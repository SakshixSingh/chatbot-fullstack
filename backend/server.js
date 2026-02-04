
import express from "express";
import dotenv from "dotenv";
import cors from "cors";

import { ChatGroq } from "@langchain/groq";

import { HumanMessage } from "@langchain/core/messages";
import { RunnableWithMessageHistory } from "@langchain/core/runnables";
import { InMemoryChatMessageHistory } from "@langchain/core/chat_history";


import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());



//creating the llm
const llm = new ChatGroq({
  apiKey: process.env.GROQ_API_KEY,
  model: "llama-3.1-8b-instant",
});

//prompt template

//    This tells LangChain:
 // - where to inject chat history
 // - where to inject new user input

const prompt = ChatPromptTemplate.fromMessages([
  new MessagesPlaceholder("history"),
  ["human", "{input}"],
]);

// Combine prompt to  model
const chain = prompt.pipe(llm);

//memory store

const messageStore = new Map();

const getMessageHistory = (sessionId) => {
  if (!messageStore.has(sessionId)) {
    messageStore.set(
      sessionId,
      new InMemoryChatMessageHistory()
    );
  }
  return messageStore.get(sessionId);
};

//wrap with memory

const chatWithMemory = new RunnableWithMessageHistory({
  runnable: chain,              
  getMessageHistory,
  inputMessagesKey: "input",    
  historyMessagesKey: "history" 
});


//routes

app.get("/test", async (req, res) => {
  try {
    const response = await llm.invoke([
      new HumanMessage("Say hello in 4 languages"),
    ]);
    res.json({ reply: response.content });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



app.post("/chat", async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    const response = await chatWithMemory.invoke(
      { input: message },
      {
        configurable: {
          sessionId: sessionId || "default",
        },
      }
    );

    res.json({ reply: response.content });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});



app.listen(8000, () => {
  console.log(" Server running on port 8000");
});
