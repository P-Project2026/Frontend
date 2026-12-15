import { useCallback, useEffect, useState } from "react";
import { fetchIngredients } from "../api/ingredients.js";

export default function useIngredients(enabled) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(!!enabled);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    if (!enabled) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      setItems(await fetchIngredients());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { items, loading, error, reload };
}