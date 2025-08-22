import { useEffect, useState } from "react";

function App() {
  const [content, setContent] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/content/")
      .then(res => res.json())
      .then(data => setContent(data))
      .catch(err => console.error("Erreur de connexion au backend ❌", err));
  }, []);

  return (
    <div>
      <h1>Frontend connecté 🚀</h1>
      <ul>
        {content.map(item => (
          <li key={item._id}>{item.title}</li>
        ))}
      </ul>
    </div>
  );
}

export default App;
