const paragraph = (text) => ({ type: 'p', text })
const list = (items) => ({ type: 'ul', items })
const table = (headers, rows) => ({ type: 'table', headers, rows })

export const conditionArticles = [
  {
    number: '01',
    title: "DRIVER'S AGE",
    blocks: [
      paragraph('The lessee, for him/herself and for every additional driver, declares to have reached the minimum age of 23 years to use Category B, C, D, D1, E, E1, E2 cars. For the other categories, the minimum age of the lessee-driver and any additional driver is 25.'),
    ],
  },
  {
    number: '02',
    title: "DRIVER'S LICENSE",
    blocks: [
      paragraph("The lessee-driver must hold a legitimate and valid driver's license, applicable both in Greece and the European Union, issued at least one (1) year before the date of the lease agreement. Non-EU citizens must hold a license valid in Greece and the EU, or an international driver's license valid and legally recognized in both, which they must present together with the valid license issued in their country."),
    ],
  },
  {
    number: '03',
    title: 'SECURITY DEPOSIT, USE OF CREDIT CARDS, MINIMUM RENTAL TIME',
    blocks: [
      list([
        'The security deposit is prepaid. Its amount is determined by the Lessor based on the vehicle category, the rent, the duration and the period.',
        'For all categories, the lessee must provide a credit card accepted by Athens Car Rental to cover the deposit and the rent prepayment. Even if the rent is paid in cash, a credit card is required for the security deposit.',
        'Refund of the deposit can take up to 25 days depending on the bank that issued the card. The Lessor is not responsible for delays caused by third parties.',
        'The minimum rental time is one (1) full day (24 hours).',
        'In case of breach of any term, the deposit or part of it is forfeited to the Lessor. The lessee and any additional driver remain liable for any further financial damage.',
        'For additional hours exceeding the agreed rental time, up to the first two hours, the daily rental charge applies; beyond the first two hours, the charge is based on the rental price for each additional day, if an extension has been agreed.',
      ]),
      table(
        ['Category', 'Deposit'],
        [
          ['B / C / D / D1 / E / E1 / E2', '€800.00'],
          ['D3 / G / E3', '€1,000.00'],
          ['F / F2 / F3 / G1 / G2', '€1,200.00'],
          ['F1 / F4 / F5 / L1', '€1,500.00'],
          ['L2 / L3 / L4 / L5', '€2,000.00'],
        ],
      ),
    ],
  },
  {
    number: '04',
    title: 'DELIVERY AND RECEIPT',
    blocks: [
      list([
        'The lessee declares having received the car, examined it and found it in excellent condition.',
        "The lessee must return the car and all forms, tools and accessories in the state received, at the time and place specified. Personal items must be taken before returning; the Lessor assumes no responsibility for them.",
        "In case of late return, the lessee must pay compensation for the period of use, compensation for incidental and consequential damage of the Lessor (lost profits, etc.), and repair any damage caused to the vehicle.",
        "The Lessor may regain possession of the car at any time, at the lessee's expense, if the car is not returned on the agreed day and time, if rent is unpaid, or if there is a risk of damage or loss. The Lessor may also report the car as misappropriated to the police authorities.",
      ]),
    ],
  },
  {
    number: '05',
    title: 'THEFT (TPC), DAMAGES (CDW), CIVIL LIABILITY',
    blocks: [
      paragraph('The lessee is liable to indemnify the Lessor for theft, loss or damage of the car and its accessories (spare tire, roof box, keys, etc.), and for damage to third parties, unless covered by the selected protections:'),
      list([
        'Theft Protection Coverage (TPC): applies only if the lessee proves all safety measures were taken and the car was used according to the agreement. Theft or loss of parts, accessories or equipment (partial theft) is not covered.',
        "Collision Damage Waiver (CDW): covers collision or fire damage when accepted and paid. Even with CDW, a minimum charge per damage applies according to the Lessor's price list, unless Full Damage Waiver (FDW) was accepted.",
      ]),
      paragraph('In every case the lessee must return the key(s). If keys are retained, no insurance cover or liability waiver applies.'),
      paragraph('CDW and FDW do NOT cover damage to: the bottom of the car; tires (including spare) and wheels; damage during loading, unloading or carriage on ships, trains or other transport without prior written consent; the interior; the glass windows; extreme dirtiness inside or outside; fuel filling errors (e.g. wrong type of fuel).'),
      paragraph('The lessee must not lend the car to third parties and must drive according to the Traffic Rules. If damage results from unsafe driving in breach of traffic rules, the lessee must indemnify the Lessor for any amount it pays.'),
    ],
  },
  {
    number: '06',
    title: 'CHARGES',
    blocks: [
      paragraph('The lessee pays: the daily fixed rent for the entire lease; the kilometers driven (unless otherwise agreed in writing); fuel charges if the car is not returned with the same fuel level; insurance covers (TPC, CDW, Personal Accident Insurance PAI, FDW); taxes, fees, tolls and surcharges; road accident file administration fees; legal costs and default interest in case of late payment; penalties, fines, and the cost of police custody and return of license plates; replacement or repair of destroyed tires or wheels and damage to the bottom of the car (unless the exemptions apply); an additional charge for pick-up or return at a point other than the one agreed without written consent; additional equipment (snow chains, child seat, GPS, mobile internet) as listed on the contract, with a replacement cost of €80.00 per item if lost or damaged; replacement of all locks and new keys if the keys are lost.'),
      list([
        'Any discounts do not apply if the bill is not properly and timely paid.',
        'All charges include 24% VAT and are subject to final review by the Lessor.',
        'Charges not paid at the beginning of the lease are paid upon return of the car.',
      ]),
    ],
  },
  {
    number: '07',
    title: 'TERMS OF USE',
    blocks: [
      paragraph("The lessee must drive as a diligent, prudent person, keep the car in good condition, check oil and water levels, tires and mechanical parts, and inform the Lessor without delay of any need for repair. Any repair or mechanical intervention without the Lessor's approval is prohibited."),
      paragraph('The car is PROHIBITED from:'),
      list([
        'leaving Greece, being loaded on a train or other transport, or being driven off the recognized asphalted road network (off-road) without written consent;',
        'transporting persons or things for a fee;',
        'pushing or towing cars, bicycles, vehicles, boats or other objects;',
        'taking part in or following races, durability tests or maximum speed tests;',
        'being driven under the influence of alcohol, drugs or any substance affecting driving ability;',
        'being sub-leased or granted to third parties;',
        'being used contrary to Greek and European law or the Traffic Rules;',
        'being used to commit criminal offenses (smuggling, human trafficking, transport of illegal immigrants or narcotics, etc.);',
        'being driven by anyone other than the lessee and declared additional drivers;',
        'transporting heavy luggage, flammable materials, polluting or malodorous items or anything dangerous to the vehicle, public health or road safety.',
      ]),
    ],
  },
  {
    number: '08',
    title: 'EXTENSION OF THE LEASE',
    blocks: [
      paragraph('The car must be returned in the condition received, at the agreed place, date and time. The exact date and time of return are proven only by a document signed by an authorized representative of the Lessor. To extend the lease, the lessee must notify the Lessor in writing at least 24 hours before the end of the lease and obtain written approval. Otherwise the lessee is civilly and criminally liable for illegal use and possession of the car. In case of extension, the original terms continue to apply, including for a replacement car.'),
    ],
  },
  {
    number: '09',
    title: 'LIABILITY',
    blocks: [
      paragraph('The Lessor is not liable for any incidental or consequential damage suffered by the lessee or a third party (human or animal) during the lease. The Lessor is not responsible for the loss or destruction of any property left, stored or transported in or on the car during or after the lease.'),
    ],
  },
  {
    number: '10',
    title: 'ROAD ACCIDENTS, FIRE, THEFT',
    blocks: [
      paragraph('In case of an accident or other incident, the lessee and additional driver must:'),
      list([
        'exchange details with the other drivers/pedestrians involved and collect details of other vehicles, owners and eyewitnesses;',
        'inform the Lessor without delay by any appropriate means;',
        'not acknowledge liability or guilt before notifying the Lessor;',
        'notify the Traffic Police and the Accident Assistance Service of the insurance company, wait for their arrival, and sign the Car Accident Statement Form and Road Accident Report Form with the Lessor;',
        'help any injured persons (National Emergency Aid Centre EKAV, Fire Brigade);',
        'take photographs of the place of the accident, the vehicles and the damage;',
        'within 24 hours, if possible, complete and sign an accident/theft solemn declaration at the nearest branch of the Lessor;',
        'in case of theft or loss, report it in writing to the nearest police authority immediately, get a copy of the report and return the key(s) to the Lessor.',
      ]),
      paragraph('Mechanical failure or accident that cannot be repaired on the spot: a replacement vehicle is provided within 24-36 hours on the Greek mainland. If the incident occurs on an island, the replacement vehicle is delivered to the nearest port within the same timeframe. The customer covers the ferry costs for both the damaged vehicle and the replacement car.'),
    ],
  },
  {
    number: '11',
    title: 'INSURANCE',
    blocks: [
      list([
        "The Lessor provides the lessee and any additional driver with insurance cover for death or personal injury to third parties (passengers or not, excluding the driver of the car) up to €1,220,000.00, and for material damage to third parties (excluding the Lessor's car) up to €1,220,000.00, provided no term of the agreement is breached. If Greek legislation changes these limits, the new amounts apply.",
        "Third-party cover applies only to persons using the car with the Lessor's permission.",
        'Luggage and its contents are not covered by insurance.',
        'If the policy has a deductible, the lessee pays that amount per individual damage upon return. If the damage is lower than the deductible, the lessee pays only the damage amount.',
        'The lessee and additional driver are solely liable for any amount excluded from the cover or exceeding its limit.',
      ]),
    ],
  },
  {
    number: '12',
    title: 'PERSONAL INFORMATION',
    blocks: [
      paragraph("The lessee-driver consents to the registration of personal data according to the Lessor's Privacy Policy published on www.athens-carrental.com. Some vehicles may carry geolocation systems (GPS), activated only in case of theft of the vehicle, after notification by the lessee/driver, to protect the company's property."),
    ],
  },
  {
    number: '13',
    title: 'OTHER TERMS',
    blocks: [
      list([
        'The car always remains the property of the Lessor; this is only a private lease.',
        'During the lease, the lessee is jointly and severally liable with any additional driver.',
        'This agreement prevails over any other written or oral agreement. Any amendment is void unless agreed in writing.',
        'All terms also apply to lease extensions and to replacement cars.',
        "In case of inconsistency between copies and the original, the Lessor's original prevails.",
      ]),
    ],
  },
  {
    number: '14',
    title: 'JURISDICTION',
    blocks: [
      paragraph('The agreement is governed by Greek Law. Any dispute is subject to the exclusive jurisdiction of the Courts of Athens.'),
    ],
  },
]
