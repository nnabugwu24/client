const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function apiFetch(path, options = {}) {
    const url = `${API_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;

    const response = await fetch(url, {
        ...options,
        credentials: "include",
        headers: {
            ...(options.header || {}),
            "Content-Type": "application/json",
        },
        cache: "no-store",
       });
    const text = await response.text();
    let data;

    try {
        data = JSON.parse(text);
    } catch {
        console.log (
            `Expected JSON but received: ${text.slice(0, 150)}`
        )

    }
  return data;
}



export async function getProducts() 
{
    const data = await apiFetch("/api/products");

    return data.products || [];
}