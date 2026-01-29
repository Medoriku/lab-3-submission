// Core estimator + rural planner logic (renamed script)
document.addEventListener('DOMContentLoaded',()=>{
  const form = document.getElementById('input-form');
  const results = document.getElementById('results');
  const resultsInner = document.getElementById('results-inner');
  const pdfBtn = document.getElementById('download-pdf');
  const printBtn = document.getElementById('print-btn');
  const demoBtn = document.getElementById('demoBtn');
  const ruralToggle = document.getElementById('rural_yes');
  const ruralFields = document.getElementById('ruralFields');

  // toggle rural fields visibility
  if(ruralToggle && ruralFields){
    ruralToggle.addEventListener('change',()=>{ ruralFields.style.display = ruralToggle.checked ? 'block' : 'none'; });
  }

  // demo button fills sample values
  if(demoBtn){
    demoBtn.addEventListener('click',()=>{
      document.getElementById('zip').value = '80521';
      document.getElementById('sqft').value = 2200;
      document.getElementById('year').value = 1974;
      document.getElementById('fuel').value = 'mixed';
      document.getElementById('ev_yes').checked = true;
      document.getElementById('rural_yes').checked = true;
      ruralFields.style.display = 'block';
      document.getElementById('population').value = 800;
      document.getElementById('visitors').value = 60;
      document.getElementById('distNearest').value = 48;
      // submit programmatically
      form.requestSubmit();
    });
  }

  form.addEventListener('submit',e=>{
    e.preventDefault();
    const data = readForm();
    const out = computeEstimate(data);
    renderResults(out);
  });

  pdfBtn.addEventListener('click',()=>{
    const el = document.getElementById('results');
    exportPDF(el);
  });

  printBtn.addEventListener('click',()=>{ window.print(); });

  function readForm(){
    return {
      zip:document.getElementById('zip').value||'80521',
      sqft:parseInt(document.getElementById('sqft').value)||2000,
      year:parseInt(document.getElementById('year').value)||1990,
      fuel:document.getElementById('fuel').value||'mixed',
      income:document.getElementById('income').checked,
      ev:document.getElementById('ev_yes').checked,
      rural:document.getElementById('rural_yes').checked,
      chargers:parseInt(document.getElementById('chargers').value)||1,
      population:document.getElementById('population') ? parseInt(document.getElementById('population').value)||0 : 0,
      visitors:document.getElementById('visitors') ? parseInt(document.getElementById('visitors').value)||0 : 0,
      distNearest:document.getElementById('distNearest') ? parseInt(document.getElementById('distNearest').value)||0 : 0
    }
  }

  function computeEstimate(inp){
    // heuristic constants
    const baselineUse = inp.sqft*6; // simplified usage proxy
    const savings = Math.round(baselineUse*0.25);
    const upgrades = [];
    if(inp.year<1980) upgrades.push({title:'Insulation & Air Sealing',cost:9000,save:Math.round(savings*0.5)});
    else upgrades.push({title:'LEDs & Smart Thermostat',cost:800,save:Math.round(savings*0.1)});
    upgrades.push({title:'Heat Pump Water Heater',cost:4200,save:Math.round(savings*0.2)});
    if(inp.ev) upgrades.push({title:'EV Charger (Level 2)',cost:1200,save:0});

    // PV sizing for simple offset
    const pvKw = Math.max(0,Math.round((inp.sqft*0.008)*10)/10); // ~8W/sqft
    const pvCost = Math.round(pvKw*3200);
    if(pvKw>0) {
      upgrades.push({title:`Solar PV (${pvKw} kW)`,cost:pvCost,save:Math.round(savings*0.6)});
    }

    const total = upgrades.reduce((s,u)=>s+u.cost,0);

    const finance = {
      options:[{type:'Clean Energy Loan',rate:0.045,term:120},{type:'PACE',rate:0.06,term:180}],
      monthly: function(principal,rate,term){
        const r = rate/12; const n=term; return Math.round((principal*r)/(1-Math.pow(1+r,-n)));
      }
    };

    // Add simple solar-specific financing & installer suggestions
    let solarData = null;
    if(pvKw>0){
      // mock incentive: demo federal ITC-style credit (26%) applied to pv cost
      const pvIncentive = Math.round(pvCost * 0.26);
      // simple solar loan example (demo math)
      const solarLoanMonthly = Math.round(((pvCost - pvIncentive) * (0.04/12)) / (1 - Math.pow(1 + (0.04/12), -120)));
      const solarInstallers = getSolarInstallers(inp.zip);
      solarData = { pvKw, pvCost, pvIncentive, solarLoanMonthly, solarInstallers };
      // expose solar financing option to main finance list
      finance.options.push({type:'Solar Loan',rate:0.04,term:120});
    }

    const out = {inputs:inp,upgrades,total,finance};
    if(solarData) out.solar = solarData;

    if(inp.rural){
      out.rural = computeRuralPlan(inp);
    }

    return out;
  }

  function computeRuralPlan(inp){
    // simple rural charger heuristic
    const chargers = Math.max(1, inp.chargers || 1);
    const costPerCharger = 7200; // install + site work
    const sitingRisk = inp.zip && inp.zip.toString().startsWith('80') ? 'low' : 'medium';
    const installers = [
      {name:'Rocky Mountain EV Installers',eta:'2-4 weeks'},
      {name:'Frontier Charge Co.',eta:'3-6 weeks'}
    ];
    const financiers = [
      {name:'Clean Energy Finance',type:'loan',min:1000},
      {name:'Rural Electrify Fund',type:'grant',min:0}
    ];
    const plan = {
      chargers, cost:chargers*costPerCharger, sitingRisk, installers, financiers,
      notes:'Recommend community-hosted Level 2 cluster with solar + battery for resiliency.'
    };
    // include user-provided context
    plan.population = inp.population; plan.visitors = inp.visitors; plan.distNearest = inp.distNearest;
    return plan;
  }

  // Helper: pick demo solar installers based on ZIP (very simple mapping)
  function getSolarInstallers(zip){
    if(!zip) return [ {name:'SolarCo (regional)', eta:'2-4 weeks'} ];
    const s = zip.toString();
    if(/^80|^81/.test(s)){
      return [ {name:'MountainVolt Solar & EV', eta:'2-4 weeks'}, {name:'Solarize Rockies', eta:'3-5 weeks'} ];
    }
    return [ {name:'SunLocal Installers', eta:'3-6 weeks'}, {name:'GreenRoof Solar', eta:'2-4 weeks'} ];
  }

  function renderResults(out){
    // show results and populate
    results.classList.remove('hidden');
    resultsInner.innerHTML='';

    const header = document.createElement('div'); header.className='card';
    header.innerHTML = `<h3>Recommended Roadmap</h3><p class="small">Estimated total: $${out.total.toLocaleString()}</p>`;
    const grid = document.createElement('div'); grid.className='grid';
    out.upgrades.forEach(u=>{
      const c = document.createElement('div'); c.className='upgrade card';
      c.innerHTML = `<h4>${u.title}</h4><div class="meta">Cost: $${u.cost.toLocaleString()} • Annual savings est: ${u.save}</div>`;
      grid.appendChild(c);
    });
    header.appendChild(grid);
    resultsInner.appendChild(header);

    // If solar detail present, add a Solar card with installers & financing
    if(out.solar){
      const s = out.solar;
      const solarCard = document.createElement('div'); solarCard.className='card';
      solarCard.innerHTML = `<h4>Solar PV recommendation</h4>
        <p class="meta">Size: <strong>${s.pvKw} kW</strong> • Installed cost: <strong>$${s.pvCost.toLocaleString()}</strong> • Estimated incentive: <strong>$${s.pvIncentive.toLocaleString()}</strong></p>
        <p class="meta">Example solar loan payment: <strong>$${s.solarLoanMonthly}/mo</strong> (demo)</p>
        <h4>Suggested solar installers</h4>
        <ul>${s.solarInstallers.map(i=>`<li>${i.name} — ETA ${i.eta}</li>`).join('')}</ul>`;
      resultsInner.insertBefore(solarCard, fin);
    }

    const fin = document.createElement('div'); fin.className='card fin';
    fin.innerHTML = `<h4>Financing examples</h4>`;
    out.finance.options.forEach(opt=>{
      const m = out.finance.monthly(out.total,opt.rate,opt.term);
      const row = document.createElement('div'); row.innerHTML = `<strong>${opt.type}:</strong> ${Math.round(opt.rate*100)}% APR • $${m}/mo`;
      fin.appendChild(row);
    });
    resultsInner.appendChild(fin);

    if(out.rural){
      const r = out.rural;
      const card = document.createElement('div'); card.className='card';
      card.innerHTML = `<h3>Rural EV Charging Plan</h3>
        <div class="meta">Chargers: ${r.chargers} • Estimated cost: $${r.cost.toLocaleString()} • Siting risk: ${r.sitingRisk}</div>
        <p class="small">${r.notes}</p>
        <h4>Suggested installers</h4>
        <ul>${r.installers.map(i=>`<li>${i.name} — ${i.eta}</li>`).join('')}</ul>
        <h4>Financing & incentives</h4>
        <ul>${r.financiers.map(f=>`<li>${f.name} (${f.type})</li>`).join('')}</ul>`;
      resultsInner.insertBefore(card, resultsInner.firstChild);
    }

    // show PDF controls
    document.getElementById('pdf-wrap').classList.remove('hidden');
  }

  // minimal client-side PDF export using html2canvas + jsPDF (cdn loaded in HTML)
  function exportPDF(el){
    const opt = {scale:1.2, useCORS:true};
    html2canvas(el,opt).then(canvas=>{
      const img = canvas.toDataURL('image/png');
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({orientation:'portrait',unit:'px',format:[canvas.width,canvas.height]});
      pdf.addImage(img,'PNG',0,0,canvas.width,canvas.height);
      pdf.save('GIH-plan.pdf');
    }).catch(err=>{alert('PDF export failed: '+(err && err.message ? err.message : err))});
  }

});
// Simple demo estimator + renderer (rules-based)
(() => {
  const incentivesDB = [
    { id: 'heatpump_state', name: 'State Heat Pump Rebate', amount: 2500, eligibility: 'All', desc: 'State rebate for heat pump systems.' },
    { id: 'federal_tax', name: 'Federal Tax Credit (ITC-like demo)', amount: 2000, eligibility: 'All', desc: 'Federal tax credit for electrification.' },
    { id: 'utility_weather', name: 'Utility Weatherization Rebate', amount: 800, eligibility: 'Income-qualified', desc: 'Utility rebate for insulation and air sealing.' }
  ];

  // Mock local grid carbon intensity profiles (gCO2 per kWh)
  const gridProfiles = {
    'xcel_co': { id: 'xcel_co', name: 'Xcel Energy (CO) — demo', intensity_g_per_kwh: 350 },
    'regional_avg': { id: 'regional_avg', name: 'US regional average', intensity_g_per_kwh: 400 },
    'high_renew': { id: 'high_renew', name: 'High-renewables grid (low carbon)', intensity_g_per_kwh: 150 }
  };

  // EV / solar/battery assumptions (demo values)
  const EV_KWH_PER_MILE = 0.3; // typical average kWh per mile
  const PV_PRODUCTION_PER_KW_PER_YEAR = 1500; // kWh produced per kW per year (demo, varies by location)
  const PV_COST_PER_KW = 2000; // $ per kW installed (illustrative)
  const BATTERY_COST_PER_KWH = 450; // $ per kWh installed (illustrative)
  const CHARGER_COST = { level1: 200, level2: 900, dcfast: 5000 };
  const EV_CHARGER_REBATE = 300; // mocked rebate

  const upgradesMaster = [
    { id: 'heatpump', title: 'Heat pump (space heating)', baseCost: 12000, savingsPerYear: 900, ghgKgPerYear: 1500, tags: ['High Impact'] },
    { id: 'insulation', title: 'Attic insulation + air sealing', baseCost: 4000, savingsPerYear: 350, ghgKgPerYear: 500, tags: ['Low Cost'] },
    { id: 'hpwh', title: 'Heat pump water heater', baseCost: 3500, savingsPerYear: 200, ghgKgPerYear: 200, tags: [] }
  ];

  function $(id) { return document.getElementById(id); }

  function formatCurrency(n){ return '$' + n.toLocaleString(undefined,{maximumFractionDigits:0}); }

  function detectRegionFromZip(zip){
    if(!zip) return 'regional_avg';
    // Simple demo mapping: Colorado ZIPs (80xxx or 81xxx) -> xcel_co
    if(/^80|^81/.test(zip)) return 'xcel_co';
    return 'regional_avg';
  }

  function computeEstimate({zip, sqft, yearBuilt, hasGas, incomeQualified, region, hasEV, evDailyMiles, evChargerLevel}){
    // Simple rules: older homes save more from insulation, gas homes benefit more from heat pump
    const age = (new Date()).getFullYear() - (yearBuilt || 1990);
    const insulationFactor = Math.max(0.9, Math.min(1.5, 1 + (age - 20)/100));

    const roadmap = upgradesMaster.map(u => {
      const scale = Math.max(0.8, Math.min(1.4, sqft / 1500));
      const cost = Math.round(u.baseCost * scale * (u.id==='insulation' ? insulationFactor : 1));
      let incentiveAmount = 0;
      // Apply incentives heuristics
      if(u.id === 'heatpump'){
        incentiveAmount += 2500; // state
        incentiveAmount += 2000; // federal
      }
      if(u.id === 'insulation' && incomeQualified){
        incentiveAmount += 800;
      }
      const net = Math.max(0, cost - incentiveAmount);
      const annualSavings = Math.round(u.savingsPerYear * scale * (hasGas && u.id==='heatpump' ? 1.1 : 1));
      return Object.assign({}, u, { upfrontCost: cost, incentiveAmount, netCost: net, annualSavings });
    });

  const totals = roadmap.reduce((acc,r)=>{ acc.upfront += r.upfrontCost; acc.net += r.netCost; acc.savings += r.annualSavings; return acc }, {upfront:0, net:0, savings:0, ghg:0});

  // Compute GHG using selected local grid intensity (g CO2 / kWh). Convert annual savings ($ used earlier) to kWh: here we assume annualSavings represents $ saved not kWh — for demo we'll reinterpret as kWh saved (illustrative).
  // In a production flow, you'd use energy kWh estimates directly. For the demo convert annualSavings (dollars) into kWh using a placeholder rate ($0.13/kWh)
  const assumedPricePerKwh = 0.13;
  const kwhSaved = Math.round(totals.savings / assumedPricePerKwh);
  const profile = gridProfiles[region] || gridProfiles['regional_avg'];
  const ghgKgPerYear = Math.round((kwhSaved * profile.intensity_g_per_kwh) / 1000);
  totals.ghg = ghgKgPerYear;

    // EV energy needs & sizing recommendations
    let ev = null;
    if(hasEV){
      const dailyMiles = Math.max(0, Number(evDailyMiles) || 0);
      const annualMiles = dailyMiles * 365;
      const annualKwh = Math.round(annualMiles * EV_KWH_PER_MILE);
      // PV sizing to meet EV annual energy
      const pvKwNeeded = +(annualKwh / PV_PRODUCTION_PER_KW_PER_YEAR).toFixed(2);
      // battery to cover one day of charging (plus buffer)
      const batteryKwh = Math.max(0, Math.round(dailyMiles * EV_KWH_PER_MILE * 1.2));

      const pvCost = Math.round(pvKwNeeded * PV_COST_PER_KW);
      const batteryCost = Math.round(batteryKwh * BATTERY_COST_PER_KWH);
      const chargerCost = CHARGER_COST[evChargerLevel] || CHARGER_COST['level2'];
      // apply mocked charger rebate
      const totalEvInstallCost = pvCost + batteryCost + chargerCost - EV_CHARGER_REBATE;

      // amortize EV system cost as an example financing option (10 year loan @5%)
      const evLoanMonthly = amort(totalEvInstallCost, 0.05, 120);

      // grid-charging cost comparison
      const gridRate = 0.13; // $/kWh demo
      const annualGridCost = Math.round(annualKwh * gridRate);

      ev = { annualMiles, annualKwh, pvKwNeeded, batteryKwh, pvCost, batteryCost, chargerCost, totalEvInstallCost, evLoanMonthly, annualGridCost };
    }

    // Financing options: simple simulated offers
    const financing = [];
    if(incomeQualified){
      financing.push({id:'zero12', title:'0% for 12 months (income-qualified)', termMonths:12, rate:0, monthly: Math.round(totals.net/12)});
    }
    financing.push({id:'loan60', title:'Low-interest loan — 5 years @6.5%', termMonths:60, rate:0.065, monthly: amort(totals.net,0.065,60)});

    return { roadmap, totals, financing, gridProfile: profile, ev };
  }

  // --- Rural Charging Planner logic ---
  function computeRuralPlan({population, visitors, distNearest, gridCapacity, priority}){
    // Heuristics and thresholds (demo rules)
    population = Number(population)||0;
    visitors = Number(visitors)||0;
    distNearest = Number(distNearest)||0;
    gridCapacity = gridCapacity === '' || gridCapacity == null ? null : Number(gridCapacity);

    const plan = { recommendations: [], estimates: {}, partnerships: [], risks: [], funding: [] };

    // Mock private-sector partners (installers & financiers) for demo
    const installers = [
      { name: 'MountainVolt Solar & EV', region: 'CO', notes: 'Rooftop solar, battery, and charger installs' },
      { name: 'FrontRange Electrics', region: 'CO', notes: 'EV charger installs & fleet electrification' },
      { name: 'RuralCharge Co.', region: 'National', notes: 'Mobile-install teams for rural and remote sites' }
    ];
    const financiers = [
      { name: 'Community Credit Union', product: 'Low-interest retrofit loan (6.5%)', contact: 'lend@ccu.demo' },
      { name: 'GreenLend Capital', product: 'Pilot financing — 0% for 12 months', contact: 'pilot@greenlend.demo' },
      { name: 'SolarLease Inc.', product: 'Lease-to-own solar + battery', contact: 'sales@solarlease.demo' }
    ];

    // Determine site type: village hub vs travel corridor
    const corridor = distNearest > 20 || visitors > 100;

    // Charger recommendations
    if(corridor && visitors > 20){
      // Recommend at least one DC fast charger plus Level 2
      plan.recommendations.push({type:'DC Fast Charger (50-150 kW)', reason:'supports through-travel and reduces range anxiety'});
      plan.recommendations.push({type:'Level 2 (public, multiple ports)', reason:'serves local residents and overnight charging'});
    } else if(population > 3000){
      plan.recommendations.push({type:'Cluster of Level 2 ports (2-6)', reason:'higher local density supports more ports'});
    } else {
      plan.recommendations.push({type:'One or two Level 2 chargers (shared)', reason:'low density; prioritize cost-effective coverage'});
    }

    // Estimate costs (very rough)
    const costLevel2PerPort = 10000; // installed cost per Level 2 port
    const costDCFC = 110000; // installed DC fast charger cost (includes equipment & install)
    const ports = (population > 3000) ? 4 : (population > 1000 ? 2 : 1);
    const estimateLevel2 = ports * costLevel2PerPort;
    const estimateDc = corridor && visitors > 20 ? costDCFC : 0;
    plan.estimates.level2 = estimateLevel2;
    plan.estimates.dcfc = estimateDc;
    plan.estimates.total = estimateLevel2 + estimateDc;

    // Grid upgrade heuristic: if DCFC present and gridCapacity provided, check capacity
    if(estimateDc > 0){
      const requiredKw = 150; // assume a single DCFC peak need
      if(gridCapacity == null){
        plan.risks.push('Unknown local grid capacity — recommend utility assessment. Consider battery buffering to avoid costly upgrades.');
      } else if(gridCapacity < requiredKw){
        plan.risks.push('Local grid capacity appears insufficient for DC fast charging; upgrades likely required (transformer/feeder).');
        plan.recommendations.push({type:'Battery-backed DCFC', reason:'Use battery storage and PV to reduce instantaneous grid draw and defer expensive upgrades'});
        plan.estimates.battery = Math.round(50 * 450); // example 50 kWh battery
      }
    }

    // Logistics recommendations
    plan.partnerships.push('Partner with regional installers and create a mobile-install team to reduce travel costs');
    plan.partnerships.push('Train and certify local electricians through short programs; consider stipend from grants');
    plan.partnerships.push('Partner with travel businesses (motels, grocery, tourism sites) for host sites and shared revenue');

    // Suggest local installers and financiers (demo list)
    plan.installers = [];
    plan.financiers = [];
    if(corridor){
      plan.installers.push(installers[2]); // RuralCharge Co.
      plan.installers.push(installers[1]); // FrontRange
      plan.financiers = financiers.slice(0,2);
    } else if(population > 3000){
      plan.installers.push(installers[0]);
      plan.installers.push(installers[1]);
      plan.financiers = financiers.slice(0,2);
    } else {
      plan.installers.push(installers[2]);
      plan.financiers = financiers.slice(1);
    }

    // Funding and private sector models
    plan.funding.push('Blend: State/utility grants + private financing (revenue-share or lease)');
    plan.funding.push('Use credit enhancements (loan-loss reserve) to lower private lender risk');
    plan.funding.push('On-bill or municipal-backed repayment where available to lower private risk');

    // Prioritization notes based on user priority
    if(priority === 'cost'){
      plan.notes = 'Prioritize Level 2 and hosted chargers; defer DC fast chargers unless corridor demand is clear.';
    } else if(priority === 'tourism'){
      plan.notes = 'Prioritize a DC fast charger on key routes combined with Level 2 at local businesses to support visitors.';
    } else {
      plan.notes = 'Balance access and cost: Level 2 for locals, DC fast chargers for travel corridors; use batteries to mitigate grid upgrades.';
    }

    return plan;
  }

  function amort(principal, annualRate, months){
    if(principal <= 0) return 0;
    const r = annualRate/12;
    const m = months;
    const monthly = (principal * r) / (1 - Math.pow(1+r, -m));
    return Math.round(monthly);
  }

  function renderResults(out){
    const {roadmap, totals, financing} = out;
    $('results').classList.remove('hidden');
    $('summary').innerHTML = `<p class="meta">Estimated upfront: <strong>${formatCurrency(totals.upfront)}</strong> • Net after incentives: <strong>${formatCurrency(totals.net)}</strong> • Estimated annual energy savings: <strong>${formatCurrency(totals.savings)}</strong></p>`;

    const ups = $('upgrades'); ups.innerHTML='';
    roadmap.forEach(u => {
      const div = document.createElement('div'); div.className='upgrade';
      div.innerHTML = `<h4>${u.title}</h4>
        <p class="meta">Cost ${formatCurrency(u.upfrontCost)} • Incentives ${formatCurrency(u.incentiveAmount)} • Net ${formatCurrency(u.netCost)}</p>
        <p class="meta">Estimated annual savings: ${formatCurrency(u.annualSavings)}</p>
        <p>${u.tags.map(t=>`<span class="tag">${t}</span>`).join(' ')}</p>`;
      ups.appendChild(div);
    });

    const fin = $('financing'); fin.innerHTML='';
    financing.forEach(f => {
      const d = document.createElement('div'); d.className='fin';
      d.innerHTML = `<h4>${f.title}</h4>
        <p class="meta">Term: ${Math.round(f.termMonths/12)} years • Monthly payment: <strong>${formatCurrency(f.monthly)}</strong></p>
        <p class="meta">Net monthly cashflow (payment - savings): <strong>${formatCurrency(f.monthly - Math.round(totals.savings/12))}</strong></p>`;
      fin.appendChild(d);
    });

    // Render rural plan if present (compact card inside results)
    if(out.rural){
      const name = out.rural.name || 'Community';
      const plan = out.rural.plan;
      const ruralDiv = document.createElement('div'); ruralDiv.className='fin';
      ruralDiv.innerHTML = `<h4>Community charging plan — ${name}</h4>
        <p class="meta">Recommended: ${plan.recommendations.map(r=>r.type).join(', ')}</p>
        <p class="meta">Estimated costs: Level2 ${formatCurrency(plan.estimates.level2)}, DCFC ${formatCurrency(plan.estimates.dcfc)}, Total ${formatCurrency(plan.estimates.total)}</p>`;
      // installers + financiers summary
      const partners = document.createElement('p'); partners.className='meta';
      const insta = (plan.installers||[]).map(i=>i.name + (i.notes?`: ${i.notes}`:''));
      const fins = (plan.financiers||[]).map(f=>f.name + (f.product?`: ${f.product}`:''));
      partners.innerHTML = `<strong>Installers:</strong> ${insta.join('; ')}<br/><strong>Financiers:</strong> ${fins.join('; ')}`;
      ruralDiv.appendChild(partners);
      // brief notes & partnerships
      const notes = document.createElement('p'); notes.className='meta'; notes.textContent = plan.notes || '';
      ruralDiv.appendChild(notes);
      // (JSON download removed — PDF available below)
      // PDF
      const pdfBtn = document.createElement('button'); pdfBtn.textContent = 'Download plan (PDF)'; pdfBtn.className='download-btn';
      pdfBtn.addEventListener('click', ()=>{
        try{
          const { jsPDF } = window.jspdf;
          const doc = new jsPDF();
          doc.setFontSize(14); doc.text(`${name} — EV Charging Plan`, 14, 18);
          doc.setFontSize(10);
          let y = 30;
          doc.text(`Summary: ${plan.recommendations.map(r=>r.type).join(', ')}`, 14, y); y += 8;
          doc.text(`Estimated costs: Level2 ${formatCurrency(plan.estimates.level2)}, DCFC ${formatCurrency(plan.estimates.dcfc)}, Total ${formatCurrency(plan.estimates.total)}`, 14, y); y += 8;
          if(plan.estimates.battery){ doc.text(`Battery suggestion: ~50 kWh (~${formatCurrency(plan.estimates.battery)})`, 14, y); y += 8; }
          y += 4;
          doc.text('Recommended installers:', 14, y); y += 8;
          (plan.installers||[]).forEach(inst=>{ doc.text(`- ${inst.name}: ${inst.notes||''}`, 16, y); y += 7; if(y > 270){ doc.addPage(); y = 20; }});
          y += 4; doc.text('Suggested financiers:', 14, y); y += 8;
          (plan.financiers||[]).forEach(fin=>{ doc.text(`- ${fin.name}: ${fin.product||''} (${fin.contact||''})`, 16, y); y += 7; if(y > 270){ doc.addPage(); y = 20; }});
          y += 6;
          doc.text('Partnerships & Funding:', 14, y); y += 8;
          (plan.funding||[]).forEach(line => { doc.text(`- ${line}`, 16, y); y += 7; if(y > 270){ doc.addPage(); y = 20; }});
          doc.save(`${name.replace(/\s+/g,'_')}_ev_plan.pdf`);
        }catch(err){ alert('PDF generation not available in this browser.'); console.error(err); }
      });
      ruralDiv.appendChild(pdfBtn);
      // insert rural card before incentives
      const incContainer = $('incentives');
      incContainer.parentNode.insertBefore(ruralDiv, incContainer);
    }

    const inc = $('incentives'); inc.innerHTML='';
    incentivesDB.forEach(i => {
      const e = document.createElement('div'); e.className='fin';
      e.innerHTML = `<h4>${i.name}</h4><p class="meta">Amount: ${formatCurrency(i.amount)} • Eligibility: ${i.eligibility}</p><p>${i.desc}</p>`;
      inc.appendChild(e);
    });

    // Render EV section if present (kept compact)
    if(out.ev){
      const ev = out.ev;
      const evContainer = document.createElement('div'); evContainer.className='fin';
      evContainer.innerHTML = `<h4>EV & solar recommendation</h4>
        <p class="meta">Annual energy: <strong>${ev.annualKwh.toLocaleString()} kWh</strong>. Solar needed: <strong>${ev.pvKwNeeded} kW</strong>. Battery: <strong>${ev.batteryKwh} kWh</strong>.</p>
        <p class="meta">Approx. install cost: <strong>${formatCurrency(ev.totalEvInstallCost)}</strong> • Example payment: <strong>${formatCurrency(ev.evLoanMonthly)}</strong>/mo (demo)</p>`;
      inc.prepend(evContainer);
    }
  }

  function readForm(){
    return {
      zip: $('zip').value || '',
      sqft: Number($('sqft').value) || 1500,
      yearBuilt: Number($('yearBuilt').value) || 1990,
      hasGas: $('hasGas').checked,
      incomeQualified: $('incomeQualified').checked,
      // advanced / rural fields
      includeRural: $('includeRural') ? $('includeRural').checked : false,
      commName: $('commName') ? $('commName').value : '',
      population: $('population') ? $('population').value : '',
      visitors: $('visitors') ? $('visitors').value : '',
      distNearest: $('distNearest') ? $('distNearest').value : '',
      gridCapacity: $('gridCapacity') ? $('gridCapacity').value : '',
      plannerPriority: $('plannerPriority') ? $('plannerPriority').value : ''
    }
  }

  document.addEventListener('DOMContentLoaded', ()=>{
    $('survey').addEventListener('submit', e=>{
      e.preventDefault();
      const payload = readForm();
      // determine region
      const regionSelect = $('gridRegion').value;
      const region = regionSelect === 'auto' ? detectRegionFromZip(payload.zip) : regionSelect;
      const out = computeEstimate(Object.assign(payload,{region, hasEV: $('hasEV')?$('hasEV').checked:false, evDailyMiles: $('evDailyMiles')?$('evDailyMiles').value:0, evChargerLevel: $('evChargerLevel')?$('evChargerLevel').value:'level2'}));
      // If user requested rural planning, compute it and attach
      if(payload.includeRural){
        const plan = computeRuralPlan({population: payload.population, visitors: payload.visitors, distNearest: payload.distNearest, gridCapacity: payload.gridCapacity, priority: payload.plannerPriority});
        out.rural = { name: payload.commName || 'Community', plan };
      }
      renderResults(out);
      window.scrollTo({top: document.getElementById('results').offsetTop - 20, behavior:'smooth'});
    });

    $('demoBtn').addEventListener('click', ()=>{
      $('zip').value='80302'; $('sqft').value='2000'; $('yearBuilt').value='1975'; $('hasGas').checked=true; $('incomeQualified').checked=false;
    });

    // show/hide rural planner fields inside Advanced options
    const includeRuralEl = $('includeRural');
    if(includeRuralEl){
      includeRuralEl.addEventListener('change', e => {
        const f = $('ruralFields');
        if(!f) return;
        f.style.display = includeRuralEl.checked ? 'block' : 'none';
      });
    }
  });
})();
