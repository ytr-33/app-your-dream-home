from fastapi import APIRouter, HTTPException, Query
import httpx

router = APIRouter(prefix="/api", tags=["geocode"])

GEOAPI_URL = "https://msearch.gsi.go.jp/address-search/AddressSearch"


@router.get("/geocode")
async def geocode(address: str = Query(..., min_length=1)):
    """
    国土地理院 住所検索APIのプロキシ。
    レスポンス: {"latitude": float, "longitude": float, "display_name": str}
    """
    async with httpx.AsyncClient(timeout=10.0) as client:
        try:
            resp = await client.get(GEOAPI_URL, params={"q": address})
            resp.raise_for_status()
        except httpx.HTTPError as e:
            raise HTTPException(status_code=502, detail=f"Geocoding API error: {e}")

    results = resp.json()
    if not results:
        raise HTTPException(status_code=404, detail="Address not found")

    # GeoJSON: geometry.coordinates = [longitude, latitude]
    first = results[0]
    coords = first["geometry"]["coordinates"]
    return {
        "latitude": coords[1],
        "longitude": coords[0],
        "display_name": first["properties"].get("title", address),
    }
