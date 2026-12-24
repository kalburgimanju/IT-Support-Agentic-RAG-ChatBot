from tavily import TavilyClient
from config import TAVILY_API_KEY

client = TavilyClient(api_key=TAVILY_API_KEY)

def search_tavily(query: str, max_results: int = 3) -> tuple[list[dict], dict]:
    """Returns (Tavily web results with percentage scores, trace dict)."""
    response = client.search(
        query=query,
        max_results=max_results,
        search_depth="basic",
    )

    formatted = []
    for item in response.get("results", []):
        pct = round(max(0.0, min(1.0, float(item.get("score", 0.0)))) * 100, 1)
        formatted.append({
            "source_type": "tavily",
            "title": item.get("title", "Web Result"),
            "url": item.get("url", ""),
            "content": item.get("content", ""),
            "score_pct": pct,
        })

    avg_score = (
        round(sum(d["score_pct"] for d in formatted) / len(formatted), 1)
        if formatted
        else 0.0
    )
    trace = {
        "heading": "Tavily Web Search",
        "text": f"Found {len(formatted)} live results (max_results={max_results}, avg match: {avg_score}%)",
    }

    return formatted, trace

# ------------------------------------------    Testing Current File   -------------------------------------------
if __name__ == "__main__":
    test_query = "Explain HR leave policy? "
    max_res = 3

    print(f"\nSearching Tavily for: '{test_query}' (max_results={max_res})...\n")
    results, trace = search_tavily(query=test_query, max_results=max_res)
    print(trace)
    
    if not results:
        print("No results returned. Check your TAVILY_API_KEY in .env.")
    else:
        for i, r in enumerate(results, start=1):
            print(f"[{i}] ({r['score_pct']}%) {r['title']}")
            print(f"    URL: {r['url']}")
            print(f"    Snippet: {r['content'][:200]}...\n")