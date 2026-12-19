import type { ApparatusComponentInfo, VivaQuestion } from '../types/lab';

export const LEARNING_OBJECTIVES: string[] = [
  'Understand the working principle of a centrifugal pump and energy conversion via centrifugal action.',
  'Identify the 17 primary hydraulic, mechanical, and instrumentation components of a centrifugal pump test rig.',
  'Explain the critical importance of pump priming and air evacuation prior to startup.',
  'Understand the inverse relationship between discharge (Q) and total manometric head (H) across valve openings.',
  'Calculate pump mechanical/electrical input power and hydraulic output power using consistent SI units.',
  'Determine hydraulic pump efficiency and overall wire-to-water efficiency accurately.',
  'Plot and interpret pump characteristic curves (H–Q, P–Q, and η–Q) from empirical trial observations.',
  'Identify the Best Efficiency Point (BEP) and evaluate pump performance under varying operating conditions.',
];

export const PRACTICAL_APPLICATIONS = [
  {
    title: 'Municipal Water Supply Systems',
    detail: 'Lifting treated water from clear-water reservoirs to elevated storage tanks and pressurized distribution mains.',
  },
  {
    title: 'Agricultural Irrigation Networks',
    detail: 'Delivering continuous high-discharge water from canals, rivers, or wells to sprinkler and drip irrigation fields.',
  },
  {
    title: 'Building Services & HVAC',
    detail: 'Booster pumping for high-rise potable water risers, chilled-water circulation loops, and fire-fighting hydrants.',
  },
  {
    title: 'Industrial Process Pumping',
    detail: 'Circulating cooling water, process fluids, and boiler feed water in manufacturing and chemical plants.',
  },
  {
    title: 'Stormwater & Flood Drainage',
    detail: 'Rapid dewatering of low-lying urban basins, highway underpasses, and construction cofferdams.',
  },
  {
    title: 'Wastewater & Sewage Handling',
    detail: 'Non-clog centrifugal impeller pumps moving raw sewage and sludge between treatment plant stages.',
  },
  {
    title: 'Agricultural & Rural Lift Schemes',
    detail: 'Multi-stage and single-stage lift irrigation pumping stations serving highland command areas.',
  },
];

export const LABORATORY_SAFETY_RULES: string[] = [
  'Never operate the centrifugal pump without completing priming; dry running damages the mechanical seal and impeller wear rings.',
  'Check all suction pipe flange joints and gland packing for air leakage before starting.',
  'Ensure the suction gate valve is completely open prior to energizing the electric motor to prevent cavitation.',
  'Verify electrical power supply connections, earthing, and wattmeter leads before turning on the main breaker.',
  'Keep hands, loose clothing, and tools clear of the rotating motor-pump shaft coupling guard.',
  'Monitor the test rig continuously for abnormal vibration, cavitation knocking noise, or excessive motor heating.',
  'Follow the standard startup (delivery valve partially closed/cracked) and shutdown sequence (close delivery valve before stopping motor).',
];

export const APPARATUS_COMPONENTS: ApparatusComponentInfo[] = [
  {
    id: 'sump',
    number: 1,
    name: 'Water Storage Sump',
    category: 'Suction & Sump',
    functionDesc: 'Stores the recirculating water supply at atmospheric pressure below the pump centerline.',
    workingPrinciple: 'Acts as a constant-level reservoir feeding the suction line while receiving discharged water from the measuring tank drain.',
    engineeringSignificance: 'Establishes the static suction lift datum and governs Net Positive Suction Head Available (NPSHa).',
  },
  {
    id: 'suction_pipe',
    number: 2,
    name: 'Suction Pipe',
    category: 'Suction & Sump',
    functionDesc: 'Conveys water from the storage sump up to the eye of the centrifugal pump impeller.',
    workingPrinciple: 'Operates below atmospheric pressure; pressure gradient created by the rotating impeller draws water upward.',
    engineeringSignificance: 'Typically sized with a larger diameter (65 mm) than the delivery pipe to minimize velocity head and friction losses on the suction side.',
  },
  {
    id: 'suction_strainer',
    number: 3,
    name: 'Suction Strainer & Foot Valve',
    category: 'Suction & Sump',
    functionDesc: 'Prevents debris entry into the impeller and retains priming water inside the suction column.',
    workingPrinciple: 'Perforated screen blocks solids; spring/gravity check flap closes automatically when flow reverses upon shutdown.',
    engineeringSignificance: 'Essential for holding water during priming and protecting narrow impeller vane passages from clogging.',
  },
  {
    id: 'suction_valve',
    number: 4,
    name: 'Suction Isolation Valve',
    category: 'Suction & Sump',
    functionDesc: 'Isolates the pump casing from the sump during maintenance or valve-closure demonstrations.',
    workingPrinciple: 'Full-bore gate valve allowing unobstructed flow when open.',
    engineeringSignificance: 'Must remain fully open during normal characteristic testing to avoid suction throttling and severe cavitation.',
  },
  {
    id: 'vacuum_gauge',
    number: 5,
    name: 'Vacuum Pressure Gauge',
    category: 'Suction & Sump',
    functionDesc: 'Measures negative gauge pressure (vacuum) at the pump suction flange.',
    workingPrinciple: 'Bourdon tube or piezoresistive transducer deflects inward under sub-atmospheric suction pressure, reading in kPa or mmHg vacuum.',
    engineeringSignificance: 'Provides Ps in the total head equation and warns against approaching water vapor pressure (cavitation).',
  },
  {
    id: 'casing',
    number: 6,
    name: 'Volute Centrifugal Casing',
    category: 'Pump & Drive',
    functionDesc: 'Encloses the impeller and collects high-velocity water discharged around its periphery.',
    workingPrinciple: 'Spiral passage of progressively increasing cross-sectional area decelerates fluid smoothly, converting kinetic energy into static pressure.',
    engineeringSignificance: 'Minimizes eddy losses and balances pressure distribution around the impeller.',
  },
  {
    id: 'impeller',
    number: 7,
    name: 'Rotating Impeller',
    category: 'Pump & Drive',
    functionDesc: 'Transfers mechanical shaft energy to the fluid via backward-curved radial vanes.',
    workingPrinciple: 'Rotation imparts centrifugal force and tangential velocity to water entering axially at the eye, flinging it radially outward.',
    engineeringSignificance: 'Primary hydraulic energy-transfer element; its diameter and blade angle define the pump H–Q curve.',
  },
  {
    id: 'motor',
    number: 8,
    name: 'Electric Drive Motor',
    category: 'Pump & Drive',
    functionDesc: 'Converts electrical energy into mechanical torque to drive the pump shaft.',
    workingPrinciple: 'AC induction motor controlled via variable-frequency drive (VFD) or speed regulator over 1000–3000 RPM.',
    engineeringSignificance: 'Supplies input power measured to compute wire-to-water overall efficiency.',
  },
  {
    id: 'coupling',
    number: 9,
    name: 'Shaft Coupling & Guard',
    category: 'Pump & Drive',
    functionDesc: 'Transmits torque from the motor shaft to the pump shaft while accommodating minor misalignment.',
    workingPrinciple: 'Flexible elastomeric/pin coupling enclosed by a perforated safety guard.',
    engineeringSignificance: 'Protects bearings from radial misalignment loads and ensures operator safety around rotating hardware.',
  },
  {
    id: 'delivery_pipe',
    number: 10,
    name: 'Delivery Pipe',
    category: 'Delivery & Measurement',
    functionDesc: 'Carries pressurized water from the pump discharge flange to the measuring tank.',
    workingPrinciple: 'Withstands positive discharge pressure (50 mm internal diameter) up to the overhead discharge outlet.',
    engineeringSignificance: 'Diameter Dd determines delivery velocity Vd = Q/Ad used in velocity-head corrections.',
  },
  {
    id: 'delivery_gauge',
    number: 11,
    name: 'Delivery Pressure Gauge',
    category: 'Delivery & Measurement',
    functionDesc: 'Measures positive static gauge pressure at the pump outlet section.',
    workingPrinciple: 'Bourdon/digital pressure sensor reading in kPa or meters of water column.',
    engineeringSignificance: 'Provides Pd in the total manometric head calculation.',
  },
  {
    id: 'delivery_valve',
    number: 12,
    name: 'Delivery Control Valve',
    category: 'Delivery & Measurement',
    functionDesc: 'Throttles the discharge flow rate from 0% (shut-off) to 100% (full open).',
    workingPrinciple: 'Varies local head-loss coefficient K, shifting the system resistance curve Hs = Hstatic + KQ².',
    engineeringSignificance: 'Enables sweeping across multiple operating points to construct complete H–Q, P–Q, and η–Q curves.',
  },
  {
    id: 'flow_sensor',
    number: 13,
    name: 'Orifice / Flow Measuring Device',
    category: 'Delivery & Measurement',
    functionDesc: 'Provides instantaneous indication of volumetric flow rate in the delivery line.',
    workingPrinciple: 'Differential-pressure constriction or inline turbine sensor calibrated to L/s.',
    engineeringSignificance: 'Used for real-time flow monitoring alongside primary volumetric tank calibration.',
  },
  {
    id: 'measuring_tank',
    number: 14,
    name: 'Volumetric Measuring Tank',
    category: 'Delivery & Measurement',
    functionDesc: 'Collects discharged water over a timed interval for primary discharge measurement.',
    workingPrinciple: 'Known cross-sectional area (0.25 m²) with piezometer sight glass scale measures exact volume V collected in time t.',
    engineeringSignificance: 'Provides high-accuracy primary discharge Q = V/t independent of inline meter drift.',
  },
  {
    id: 'drain_valve',
    number: 15,
    name: 'Drainage Valve & Return Pipe',
    category: 'Delivery & Measurement',
    functionDesc: 'Empties the measuring tank back into the sump after each trial.',
    workingPrinciple: 'Quick-opening butterfly or plug valve at the tank base directs water cleanly into the sump.',
    engineeringSignificance: 'Closes during timed collection and opens afterward to maintain closed-loop water balance.',
  },
  {
    id: 'tachometer',
    number: 16,
    name: 'Digital Tachometer',
    category: 'Pump & Drive',
    functionDesc: 'Measures the rotational speed of the pump-motor shaft in RPM.',
    workingPrinciple: 'Non-contact optical or magnetic Hall-effect sensor reading shaft pulses per revolution.',
    engineeringSignificance: 'Verifies constant speed during testing and enables Affinity Law verification across speed changes.',
  },
  {
    id: 'electrical_panel',
    number: 17,
    name: 'Electrical Measuring Console',
    category: 'Pump & Drive',
    functionDesc: 'Measures AC supply voltage (V), current (I), power factor, and electrical input power (W).',
    workingPrinciple: 'Digital wattmeter and voltmeter/ammeter module sampling instantaneous voltage and current waveforms.',
    engineeringSignificance: 'Supplies Pelectrical required for calculating overall wire-to-water pump-motor efficiency.',
  },
];

export const PROCEDURE_STEPS = [
  {
    step: 1,
    title: 'Rig Familiarization',
    shortTitle: 'Familiarization',
    instruction: 'Inspect the 17 hydraulic, mechanical, and electrical components on the test rig schematic to understand the suction, impeller, volute, and volumetric measurement loop.',
    actionLabel: 'Open Apparatus Schematic',
  },
  {
    step: 2,
    title: 'Initial Setup & Safety Check',
    shortTitle: 'Initial Setup',
    instruction: 'Verify sump water level, inspect suction/delivery piping, zero instruments, confirm the suction valve is OPEN, set delivery valve to ~25–35% starting position, and acknowledge laboratory safety precautions.',
    actionLabel: 'Complete Setup Checklist',
  },
  {
    step: 3,
    title: 'Pump Priming',
    shortTitle: 'Priming',
    instruction: 'Fill the volute casing and suction line completely with water via the priming funnel until all trapped air is evacuated. The motor interlock prevents startup until priming is complete.',
    actionLabel: 'Prime Pump in Simulation',
  },
  {
    step: 4,
    title: 'Starting the Motor',
    shortTitle: 'Start Motor',
    instruction: 'Turn ON the pump motor at the desired test speed (e.g., 1450 RPM). Observe impeller rotation, suction vacuum build-up, and delivery pressure rise.',
    actionLabel: 'Start Pump Motor',
  },
  {
    step: 5,
    title: 'Initial Measurement',
    shortTitle: 'Initial Trial',
    instruction: 'Run the volumetric measuring tank timer to capture collection volume V and time t, then record your first steady-state trial into the observation table.',
    actionLabel: 'Record Trial #1',
  },
  {
    step: 6,
    title: 'Vary Delivery Valve (5–10 Trials)',
    shortTitle: 'Valve Sweep',
    instruction: 'Gradually adjust the delivery control valve across at least 5 distinct openings (8–10 recommended, e.g., 15% to 100%) and record each steady-state trial.',
    actionLabel: 'Record Multi-Point Trials',
  },
  {
    step: 7,
    title: 'Verify Observation Data',
    shortTitle: 'Data Review',
    instruction: 'Review recorded pressures, volumes, times, and input powers in the Observation Table. Correct or refine any trial if needed; derived quantities update automatically.',
    actionLabel: 'Inspect Observation Table',
  },
  {
    step: 8,
    title: 'Scientific Calculations',
    shortTitle: 'Calculations',
    instruction: 'Examine step-by-step derivations for Discharge, Pipe Velocities, Total Manometric Head, Hydraulic Power, Input Power, and Efficiency.',
    actionLabel: 'Open Calculation Panel',
  },
  {
    step: 9,
    title: 'Plot Characteristic Curves',
    shortTitle: 'Plot Curves',
    instruction: 'Analyze Head–Discharge, Power–Discharge, and Efficiency–Discharge graphs to locate the experimental Best Efficiency Point (BEP).',
    actionLabel: 'View Characteristic Curves',
  },
  {
    step: 10,
    title: 'Safe Shutdown Sequence',
    shortTitle: 'Shutdown',
    instruction: 'Throttle the delivery valve toward closed position, stop the electric motor, drain the measuring tank to the sump, and finalize your laboratory report.',
    actionLabel: 'Complete Shutdown',
  },
];

export const VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 1,
    topic: 'Fundamentals',
    question: 'What is a centrifugal pump?',
    answer:
      'A centrifugal pump is a rotodynamic hydraulic machine that converts mechanical rotational energy from a prime mover (such as an electric motor) into hydraulic pressure and kinetic energy of a fluid by imparting centrifugal action through a rotating impeller.',
  },
  {
    id: 2,
    topic: 'Working Principle',
    question: 'Explain the working principle of a centrifugal pump.',
    answer:
      'When the impeller rotates inside a fluid-filled casing, it imparts angular momentum and centrifugal force to the liquid, forcing it radially outward from the impeller eye to the outer periphery. This creates a low-pressure zone at the eye that draws fresh water up the suction pipe, while the volute casing decelerates the high-velocity discharge to convert kinetic energy into static pressure head.',
  },
  {
    id: 3,
    topic: 'Priming',
    question: 'Why is priming essential before starting a centrifugal pump?',
    answer:
      'Because the head developed by a centrifugal pump depends on fluid density (ΔP = ρgH). Air has roughly 1/800th the density of water, so an air-filled impeller generates negligible suction vacuum and cannot lift water from the sump. Running dry also overheats mechanical seals and wear rings.',
  },
  {
    id: 4,
    topic: 'Impeller',
    question: 'What is the function of the impeller and why are backward-curved vanes commonly used?',
    answer:
      'The impeller is the rotating element that transfers shaft energy directly to the fluid. Backward-curved vanes are standard in centrifugal pumps because they deliver higher hydraulic efficiency, lower exit kinetic energy losses, stable rising-head characteristics, and prevent motor overloading at high flow rates.',
  },
  {
    id: 5,
    topic: 'Volute Casing',
    question: 'What is the role of the volute casing?',
    answer:
      'The volute casing is an airtight spiral chamber of gradually increasing cross-sectional area surrounding the impeller. Its primary function is to collect water leaving the impeller periphery and smoothly reduce its velocity, converting velocity head into useful static pressure head with minimal eddy losses.',
  },
  {
    id: 6,
    topic: 'Suction Head',
    question: 'Define suction head and explain why the suction pipe gauge reads negative (vacuum) pressure.',
    answer:
      'Suction head is the vertical lift plus suction line friction and velocity head from the sump water surface to the pump centerline. Because atmospheric pressure acts on the open sump surface while the pump eye is at a lower pressure to induce upward flow, the suction gauge registers sub-atmospheric (negative/vacuum) gauge pressure.',
  },
  {
    id: 7,
    topic: 'Delivery Head',
    question: 'What is delivery head?',
    answer:
      'Delivery head is the vertical height from the centerline of the pump up to the point of discharge, plus the friction and minor losses in the delivery pipeline and the velocity head at the outlet. On the test rig, the delivery pressure gauge measures the static gauge pressure generated immediately downstream of the pump.',
  },
  {
    id: 8,
    topic: 'Total Head',
    question: 'Write the complete equation for Total Pump Head (H) between suction and delivery gauges.',
    answer:
      'By applying the steady-flow energy (Bernoulli) equation between the suction (s) and delivery (d) gauge sections: H = (Pd - Ps)/(ρg) + (Vd² - Vs²)/(2g) + (Zd - Zs), where Pd and Ps are gauge pressures in Pa, Vd and Vs are pipe velocities in m/s, and Zd - Zs is the vertical elevation difference between gauge centers.',
  },
  {
    id: 9,
    topic: 'Discharge Measurement',
    question: 'How is discharge measured in the laboratory volumetric tank method?',
    answer:
      'The drain valve of the measuring tank (of known plan area A) is closed, and water entering from the delivery line raises the water level by height Δh over a measured time interval t. The collected volume V = A × Δh (in m³) divided by time t (in seconds) gives the volumetric discharge Q = V / t (m³/s).',
  },
  {
    id: 10,
    topic: 'Hydraulic Power',
    question: 'What is hydraulic output power and what are its SI units?',
    answer:
      'Hydraulic output power (Ph) is the useful rate of hydraulic energy delivered to the water by the pump: Ph = ρ g Q H, where ρ is water density (kg/m³), g = 9.81 m/s², Q is discharge (m³/s), and H is total pump head (m). In SI units, Ph is expressed in Watts (W) or kilowatts (kW).',
  },
  {
    id: 11,
    topic: 'Efficiency',
    question: 'Distinguish between shaft pump efficiency and overall wire-to-water efficiency.',
    answer:
      'Pump shaft efficiency (η_pump = Ph / P_shaft × 100) compares hydraulic output power to mechanical power delivered at the pump shaft, accounting for hydraulic, volumetric, and disc-friction losses. Overall efficiency (η_overall = Ph / P_electrical × 100) compares hydraulic output to electrical input power supplied to the motor, additionally including electric motor and drive losses.',
  },
  {
    id: 12,
    topic: 'Best Efficiency Point',
    question: 'What is the Best Efficiency Point (BEP) and why should pumps operate near it?',
    answer:
      'The Best Efficiency Point (BEP) is the specific discharge and head on the pump characteristic curve where efficiency reaches its maximum. Operating near BEP minimizes shock losses at vane entry, reduces recirculation and radial shaft thrust, lowers vibration/cavitation risk, and achieves maximum energy economy.',
  },
  {
    id: 13,
    topic: 'Characteristic Curves',
    question: 'Describe the typical shapes of H–Q, P–Q, and η–Q curves for a centrifugal pump.',
    answer:
      'At constant speed: (1) Total Head (H) starts highest at zero discharge (shut-off head) and decreases parabolically as Q increases; (2) Input Power (P) starts at a non-zero churn value at Q = 0 and rises steadily with Q; (3) Efficiency (η) starts at 0% when Q = 0, rises to a peak at BEP, and declines thereafter.',
  },
  {
    id: 14,
    topic: 'Affinity Laws',
    question: 'State the centrifugal pump Affinity Laws for changes in rotational speed.',
    answer:
      'For a geometrically similar pump operating at dynamically similar points (constant impeller diameter): Discharge scales linearly with speed (Q₂/Q₁ = N₂/N₁), Head scales with the square of speed (H₂/H₁ = (N₂/N₁)²), and Power scales with the cube of speed (P₂/P₁ = (N₂/N₁)³), assuming constant fluid density and negligible Reynolds-number efficiency shift.',
  },
  {
    id: 15,
    topic: 'Applications',
    question: 'Why do civil engineers start a centrifugal pump with the delivery valve partially closed?',
    answer:
      'Unlike positive-displacement pumps, a centrifugal pump consumes its minimum input power at shut-off (closed delivery valve). Starting with the delivery valve closed or slightly cracked minimizes motor starting current, prevents circuit overload, and avoids sudden hydraulic shock (water hammer) in empty or rising delivery mains.',
  },
];
