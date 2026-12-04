import { useEffect, useState } from "react";
import { fetchIngredients } from "../api/ingredients.js";

export default function useIngredients(enabled) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!enabled) {
      setItems([]);
      return;
    }
    setLoading(true);
    fetchIngredients()
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [enabled]);

  return { items, loading, error };
}