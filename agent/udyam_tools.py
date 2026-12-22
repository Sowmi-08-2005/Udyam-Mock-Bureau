"""Python client tools for the Udyam Mock Bureau synthetic API."""
import os
import requests

BASE_URL = os.getenv("UDYAM_BASE_URL", "http://localhost:8888").rstrip("/")
API_KEY = os.getenv("UDYAM_API_KEY", "")
TIMEOUT = 20

TOOLS = ["get_enterprises", "get_udyam_record", "get_classification"]
OPENAI_TOOLS = [
 {"type":"function","function":{"name":"get_enterprises","description":"List synthetic Udyam enterprises","parameters":{"type":"object","properties":{},"required":[]}}},
 {"type":"function","function":{"name":"get_udyam_record","description":"Get a synthetic Udyam record by registration number","parameters":{"type":"object","properties":{"udyam_number":{"type":"string"}},"required":["udyam_number"]}}},
 {"type":"function","function":{"name":"get_classification","description":"Get MSME classification thresholds","parameters":{"type":"object","properties":{},"required":[]}}}
]
def _get(path):
    if not API_KEY:
        raise RuntimeError("Set UDYAM_API_KEY before calling protected API endpoints.")
    r=requests.get(BASE_URL+"/api"+path,headers={"X-API-Key":API_KEY},timeout=TIMEOUT)
    r.raise_for_status()
    return r.json()
def get_enterprises(): return _get("/enterprises")
def get_udyam_record(udyam_number): return _get("/udyam/"+str(udyam_number))
def get_classification(): return _get("/classification")
def run_tool(name, arguments=None):
    arguments=arguments or {}
    if name=="get_enterprises": return get_enterprises()
    if name=="get_udyam_record": return get_udyam_record(arguments["udyam_number"])
    if name=="get_classification": return get_classification()
    raise ValueError("Unknown tool: "+name)
