import { useState } from "react";
import './App.css'

function App() {
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");

  const sendMessage = async () => {
    const res = await fetch("http://localhost:8000/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    const data = await res.json();
    setReply(data.reply);
  };

  return (
    <div style={{ padding: "40px" }}>
      <h2>Simple Chatbot</h2>

      <input
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Type something..."
      />

      <button onClick={sendMessage}>Send</button>

      <p><strong>Reply:</strong> {reply}</p>
    </div>
  );
}

export default App;
