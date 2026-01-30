import express from "express"
import dotenv from "dotenv"
import cors from "cors"
import Groq from "groq-sdk";


const app=express();
dotenv.config();
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

app.use(express.json());
app.use(cors());

//testing the if ai is responding or not by giving content

app.get('/test',async(req,res)=>{
    try {
        const completion = await groq.chat.completions.create({
            model:"llama-3.1-8b-instant",
            messages:[{role:"user",content:"Say hello in 4 languages"}],
        });
        res.json({
            reply:completion.choices[0].message.content,
        })
    } catch (err) {
        res.status(500).json({error:err.message});
    }
})


//api to post user input to ai and check if it responds

app.post('/chat',async (req,res)=>{
    try {
        const {message}=req.body;

        const completion = await groq.chat.completions.create({
            model:"llama-3.1-8b-instant",
            messages:[{role:"user",content:message}],
        });
        res.json({
            reply:completion.choices[0].message.content,
        })

    } catch (error) {
        res.status(500).json({error:err.message});
    }
})

const PORT=8000;

app.listen(PORT,()=>{
    console.log(`server is running at ${PORT}`);
})