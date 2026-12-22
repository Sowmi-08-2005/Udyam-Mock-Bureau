"""Simple end-to-end test for the deployed Udyam Mock Bureau API."""
import os, json, requests
from agent.udyam_tools import run_tool
base=os.getenv("UDYAM_BASE_URL","http://localhost:8888").rstrip("/")
print("API HEALTH:")
print(json.dumps(requests.get(base+"/api/health",timeout=15).json(),indent=2))
print("\nAGENT TOOLS:")
from agent.udyam_tools import TOOLS
print(TOOLS)
print("\nSAMPLE ENTERPRISE:")
print(json.dumps(run_tool("get_udyam_record",{"udyam_number":"UDYAM-TN-00-0000001"}),indent=2))
print("\nENTERPRISE DIRECTORY:")
print(json.dumps(run_tool("get_enterprises"),indent=2))
print("\nCLASSIFICATION THRESHOLDS:")
print(json.dumps(run_tool("get_classification"),indent=2))
