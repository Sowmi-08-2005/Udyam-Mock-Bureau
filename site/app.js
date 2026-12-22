const API="/api";
function openPanel(type){const w=document.getElementById("workspace"),b=document.getElementById("panelBody"),t=document.getElementById("panelTitle");w.hidden=false;w.scrollIntoView({behavior:"smooth"});
if(type==="verify"){t.textContent="Verify a sample Udyam record";b.innerHTML=`<div class="form-grid"><div class="field"><label>Udyam Registration Number</label><input id="udyamNo" placeholder="UDYAM-TN-00-0000001"></div></div><div class="form-actions"><button class="btn primary" onclick="verifyRecord()">Verify record</button></div><div id="output"></div>`;}
else{t.textContent="New enterprise registration preview";b.innerHTML=`<p>This is a non-submitting demonstration. Do not enter real personal or identity information.</p><div class="form-grid"><div class="field"><label>Enterprise name (fictional)</label><input id="ename" placeholder="Example: Sunrise Components"></div><div class="field"><label>Organisation type</label><select id="otype"><option>Proprietorship</option><option>Partnership</option><option>Private Limited Company</option><option>LLP</option></select></div><div class="field"><label>Major activity</label><select id="activity"><option>Manufacturing</option><option>Services</option></select></div><div class="field"><label>Investment (₹ crore)</label><input id="investment" type="number" min="0" step=".01" placeholder="0.50"></div><div class="field"><label>Annual turnover (₹ crore)</label><input id="turnover" type="number" min="0" step=".01" placeholder="1.20"></div></div><div class="form-actions"><button class="btn primary" onclick="previewRegistration()">Preview classification</button></div><div id="output"></div>`;}}
function closePanel(){document.getElementById("workspace").hidden=true}


async function verifyRecord() {
  const n = document.getElementById("udyamNo").value.trim();
  const o = document.getElementById("output");

  if (!n) {
    o.textContent = "Enter a sample registration number.";
    return;
  }

  const apiKey = prompt("Enter your individual Udyam demo API key:");

  if (!apiKey || !apiKey.trim()) {
    o.textContent = "API key is required to verify this record.";
    return;
  }

  try {
    const r = await fetch(
      `${API}/udyam/${encodeURIComponent(n)}`,
      {
        method: "GET",
        headers: {
          "X-API-Key": apiKey.trim()
        }
      }
    );

    const result = await r.json();

    o.className = "result";

    if (!r.ok || !result.data) {
      o.textContent = result.message || result.error || "Record not found.";
      return;
    }

    const d = result.data;

    o.textContent =
      "UDYAM RECORD DETAILS\n\n" +
      "Registration Number: " + d.udyam_number + "\n" +
      "Enterprise Name: " + d.enterprise_name + "\n" +
      "Organisation Type: " + d.organisation_type + "\n" +
      "Major Activity: " + d.major_activity + "\n" +
      "Category: " + d.category + "\n" +
      "Investment: ₹" + d.investment_crore + " Crore\n" +
      "Turnover: ₹" + d.turnover_crore + " Crore\n" +
      "State: " + d.state + "\n" +
      "District: " + d.district + "\n" +
      "Status: " + d.status;

  } catch (e) {
    o.textContent = "Unable to contact demo API.";
  }
}



async function previewRegistration() {
  const enterpriseName = document.getElementById("ename").value.trim();
  const organisationType = document.getElementById("otype").value;
  const majorActivity = document.getElementById("activity").value;
  const investment = Number(document.getElementById("investment").value);
  const turnover = Number(document.getElementById("turnover").value);
  const output = document.getElementById("output");

  if (
    !enterpriseName ||
    document.getElementById("investment").value === "" ||
    document.getElementById("turnover").value === "" ||
    investment < 0 ||
    turnover < 0
  ) {
    output.textContent = "Please enter valid details in all fields.";
    return;
  }

  try {
    const response = await fetch(`${API}/classification`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        enterprise_name: enterpriseName,
        organisation_type: organisationType,
        major_activity: majorActivity,
        investment_crore: investment,
        turnover_crore: turnover
      })
    });

    const result = await response.json();

    output.className = "result";

    if (!response.ok) {
      output.textContent = result.message || result.error || "Unable to calculate classification.";
      return;
    }

    output.innerHTML = `
      <h3>Enterprise Registration Preview</h3>
      <p><strong>Enterprise Name:</strong> ${result.enterprise_name}</p>
      <p><strong>Organisation Type:</strong> ${result.organisation_type}</p>
      <p><strong>Major Activity:</strong> ${result.major_activity}</p>
      <p><strong>Investment:</strong> ₹${result.investment_crore} Crore</p>
      <p><strong>Annual Turnover:</strong> ₹${result.turnover_crore} Crore</p>
      <hr>
      <h3>MSME Classification: ${result.classification}</h3>
      <p><strong>Note:</strong> ${result.note}</p>
    `;

  } catch (error) {
    output.textContent = "Unable to contact demo API.";
  }
}

async function loadDirectory(){const s=document.getElementById("directory");s.hidden=false;s.scrollIntoView({behavior:"smooth"});const el=document.getElementById("records");try{const r=await fetch(`${API}/enterprises`),d=await r.json();el.innerHTML=(d.data||[]).map(x=>`<div class="record"><b>${x.enterprise_name}</b><small>${x.udyam_number} · ${x.category} · ${x.major_activity}</small></div>`).join("")}catch(e){el.textContent="Unable to load records."}}

async function generateApiKey(){const token=document.getElementById("adminToken").value.trim(),out=document.getElementById("keyResult");if(!token){out.textContent="Enter the administrator token.";return}out.textContent="Generating...";try{const r=await fetch("/api/admin/keys",{method:"POST",headers:{"Content-Type":"application/json","X-Admin-Token":token},body:"{}"});const d=await r.json();out.textContent=r.ok?JSON.stringify(d,null,2):("Error: "+(d.message||d.error||"Request failed"));}catch(e){out.textContent="Unable to contact API."}}
