// Sales tax rates copied from official state revenue department pages.
// Numbers appear only when that exact figure was read on the linked page.
// checked: the calendar day FiscalHour last opened the source.

const CHECKED = "2026-12-31";

function source(title, url, publisher) {
  return { title, url, publisher, date: CHECKED };
}

const states = [
  {
    name: "Alabama",
    slug: "alabama",
    stateRate: null,
    localStack:
      "Alabama publishes directories of city, county, and state sales and use tax rates. Confirm the combined rate for an address on the linked Alabama Department of Revenue pages.",
    source: source(
      "Sales & Use",
      "https://www.revenue.alabama.gov/sales-use/",
      "Alabama Department of Revenue",
    ),
  },
  {
    name: "Alaska",
    slug: "alaska",
    stateRate: null,
    localStack:
      "Alaska has no statewide retail sales tax in the usual state-rate sense. Some local governments levy their own sales taxes. Confirm on the linked Alaska Department of Revenue site and with the local government.",
    source: source("Alaska Department of Revenue", "https://tax.alaska.gov/", "Alaska Department of Revenue"),
  },
  {
    name: "Arizona",
    slug: "arizona",
    stateRate: null,
    localStack:
      "Arizona’s Transaction Privilege Tax (TPT) is a tax on the vendor. State and city rate tables and a monthly TPT newsletter are on the Arizona Department of Revenue site. Confirm the rate for a location there.",
    source: source(
      "Transaction Privilege Tax (TPT)",
      "https://azdor.gov/transaction-privilege-tax-tpt",
      "Arizona Department of Revenue",
    ),
  },
  {
    name: "Arkansas",
    slug: "arkansas",
    stateRate: "6.5%",
    localStack:
      "The state sales and use tax rate is 6.500%. City and county local taxes can apply in addition. Use the Arkansas Department of Finance and Administration rate pages for the local piece.",
    source: source(
      "Sales & Use Tax",
      "https://www.dfa.arkansas.gov/excise-tax/sales-and-use-tax/",
      "Arkansas Department of Finance and Administration",
    ),
  },
  {
    name: "California",
    slug: "california",
    stateRate: "7.25%",
    localStack:
      "The statewide rate is 7.25%. Cities and counties may add district taxes; CDTFA says those district rates commonly range from 0.10% to 2.00%, and some areas have more than one district tax. Combined city and county rates are in CDTFA’s SalesTaxRates spreadsheet for the current quarter.",
    source: source(
      "California City & County Sales & Use Tax Rate Information",
      "https://www.cdtfa.ca.gov/taxes-and-fees/sales-use-tax-rates.htm",
      "California Department of Tax and Fee Administration",
    ),
  },
  {
    name: "Colorado",
    slug: "colorado",
    stateRate: null,
    localStack:
      "Colorado allows state and local sales taxes that can stack by jurisdiction. Confirm the current state and local pieces on the Colorado Department of Revenue site.",
    source: source("Colorado Department of Revenue", "https://tax.colorado.gov/", "Colorado Department of Revenue"),
  },
  {
    name: "Connecticut",
    slug: "connecticut",
    stateRate: null,
    localStack:
      "Confirm the statewide sales and use tax rate and any local rules on the Connecticut Department of Revenue Services sales tax pages.",
    source: source(
      "Sales and Use Taxes",
      "https://portal.ct.gov/DRS/Sales-Tax/Sales-and-Use-Taxes",
      "Connecticut Department of Revenue Services",
    ),
  },
  {
    name: "Delaware",
    slug: "delaware",
    stateRate: "None",
    localStack:
      "Delaware does not impose a consumer retail sales tax. The Division of Revenue instead levies a Gross Receipts Tax on the seller’s gross revenues. That tax is not added at the register as a sales tax on the buyer.",
    source: source(
      "Gross Receipts Tax FAQs",
      "https://revenue.delaware.gov/business-tax/gross-receipts-tax/",
      "Delaware Division of Revenue",
    ),
  },
  {
    name: "District of Columbia",
    slug: "district-of-columbia",
    stateRate: null,
    localStack:
      "The District of Columbia Office of Tax and Revenue administers sales and use tax for the District. Confirm the current rate on the linked OTR sales and use tax page and related rate materials.",
    source: source(
      "Sales & Use Tax",
      "https://otr.cfo.dc.gov/page/sales-use-tax",
      "District of Columbia Office of Tax and Revenue",
    ),
  },
  {
    name: "Florida",
    slug: "florida",
    stateRate: "6%",
    localStack:
      "Florida’s general state sales tax rate is 6%. Counties may also impose a discretionary sales surtax (local option county sales tax). Dealers collect both the state tax and any county surtax.",
    source: source(
      "Sales and Use Tax",
      "https://floridarevenue.com/taxes/taxesfees/Pages/sales_tax.aspx",
      "Florida Department of Revenue",
    ),
  },
  {
    name: "Georgia",
    slug: "georgia",
    stateRate: "4%",
    localStack:
      "The state sales and use tax rate of 4% is included in the jurisdiction rates on Georgia’s General Rate Chart (with named exceptions on that chart). Cities and counties add local option and other local taxes; Atlanta also has a 1% Municipal Option Sales Tax (MOST) described on the Department of Revenue site.",
    source: source(
      "General Rate Chart — Effective October 1, 2026 through December 31, 2026",
      "https://dor.georgia.gov/document/document/general-rate-chart-effective-october-1-2026-through-december-31-2026/download",
      "Georgia Department of Revenue",
    ),
  },
  {
    name: "Hawaii",
    slug: "hawaii",
    stateRate: null,
    localStack:
      "Hawaii’s General Excise Tax is administered by the Department of Taxation. Confirm the current rate and any county surcharge on the linked Department of Taxation site.",
    source: source("Hawaii Department of Taxation", "https://tax.hawaii.gov/", "Hawaii Department of Taxation"),
  },
  {
    name: "Idaho",
    slug: "idaho",
    stateRate: null,
    localStack:
      "Confirm Idaho’s state sales tax rate and any local option taxes on the Idaho State Tax Commission sales tax pages.",
    source: source("Sales tax", "https://tax.idaho.gov/taxes/sales-tax/", "Idaho State Tax Commission"),
  },
  {
    name: "Illinois",
    slug: "illinois",
    stateRate: null,
    localStack:
      "Illinois “sales tax” combines state and local retailers’ occupation and use taxes. The Illinois Department of Revenue says the actual rate at a location may be higher than the fundamental rate because of home-rule, mass-transit, and other local taxes. Use the Tax Rate Finder in MyTax Illinois for an address.",
    source: source(
      "Retailers' Occupation Tax / Sales Tax",
      "https://tax.illinois.gov/research/taxinformation/sales/rot.html",
      "Illinois Department of Revenue",
    ),
  },
  {
    name: "Indiana",
    slug: "indiana",
    stateRate: "7%",
    localStack:
      "Indiana Department of Revenue says businesses that sell goods or tangible personal property must register to collect a seven percent sales tax. Confirm any additional local registrations (food and beverage, lodging, and similar) on the same sales tax page.",
    source: source(
      "Sales Tax",
      "https://www.in.gov/dor/business-tax/sales-tax/",
      "Indiana Department of Revenue",
    ),
  },
  {
    name: "Iowa",
    slug: "iowa",
    stateRate: null,
    localStack:
      "Confirm Iowa’s state sales and use tax rate and local option sales tax on the Iowa Department of Revenue site.",
    source: source("Iowa Department of Revenue", "https://tax.iowa.gov/", "Iowa Department of Revenue"),
  },
  {
    name: "Kansas",
    slug: "kansas",
    stateRate: "6.5%",
    localStack:
      "Kansas imposes a 6.5 percent state retailers’ sales tax (effective July 1, 2015 on the Department of Revenue page), plus applicable local taxes. Local rate changes are listed separately on the Department’s site.",
    source: source(
      "Sales Tax Information",
      "https://www.ksrevenue.gov/bustaxtypessales.html",
      "Kansas Department of Revenue",
    ),
  },
  {
    name: "Kentucky",
    slug: "kentucky",
    stateRate: "6%",
    localStack:
      "Kentucky Sales and Use Tax is imposed at 6 percent of gross receipts or purchase price. The Department of Revenue page states there are no local sales and use taxes.",
    source: source(
      "Sales & Use Tax",
      "https://revenue.ky.gov/Business/Sales-Use-Tax/Pages/default.aspx",
      "Kentucky Department of Revenue",
    ),
  },
  {
    name: "Louisiana",
    slug: "louisiana",
    stateRate: null,
    localStack:
      "Louisiana has state and local sales taxes. Confirm the current state rate and parish or city locals on the Louisiana Department of Revenue site.",
    source: source(
      "Louisiana Department of Revenue",
      "https://revenue.louisiana.gov/",
      "Louisiana Department of Revenue",
    ),
  },
  {
    name: "Maine",
    slug: "maine",
    stateRate: null,
    localStack:
      "Confirm Maine’s sales and use tax rate on the Maine Revenue Services sales and use tax pages.",
    source: source(
      "Sales/Use & Service Provider Tax",
      "https://www.maine.gov/revenue/taxes/sales-use-service-provider-tax",
      "Maine Revenue Services",
    ),
  },
  {
    name: "Maryland",
    slug: "maryland",
    stateRate: null,
    localStack:
      "Confirm Maryland’s sales and use tax rate on the Comptroller of Maryland sales and use tax pages.",
    source: source(
      "Sales and Use Tax",
      "https://www.marylandtaxes.gov/business/sales-use/",
      "Comptroller of Maryland",
    ),
  },
  {
    name: "Massachusetts",
    slug: "massachusetts",
    stateRate: null,
    localStack:
      "Confirm Massachusetts’s sales and use tax rate on the Massachusetts Department of Revenue guides.",
    source: source(
      "Sales and Use Tax",
      "https://www.mass.gov/guides/sales-and-use-tax",
      "Massachusetts Department of Revenue",
    ),
  },
  {
    name: "Michigan",
    slug: "michigan",
    stateRate: "6%",
    localStack:
      "Michigan requires a 6% sales tax on taxable retail sales. The Treasury page states Michigan does not allow city or local units to impose sales tax. Residential electricity, gas, and home heating fuels are taxed at 4%.",
    source: source(
      "Sales and Use Taxes",
      "https://www.michigan.gov/taxes/business-taxes/sales-use-tax",
      "Michigan Department of Treasury",
    ),
  },
  {
    name: "Minnesota",
    slug: "minnesota",
    stateRate: null,
    localStack:
      "Minnesota administers state and local sales and use taxes. Use the Department of Revenue’s Calculate Sales Tax Rate tool for an address; local sales tax notices are linked from the sales and use tax hub.",
    source: source(
      "Sales and Use Tax",
      "https://www.revenue.state.mn.us/sales-and-use-tax",
      "Minnesota Department of Revenue",
    ),
  },
  {
    name: "Mississippi",
    slug: "mississippi",
    stateRate: null,
    localStack:
      "Confirm Mississippi’s state sales and use tax rate and any local levies on the Department of Revenue site.",
    source: source("Mississippi Department of Revenue", "https://www.dor.ms.gov/", "Mississippi Department of Revenue"),
  },
  {
    name: "Missouri",
    slug: "missouri",
    stateRate: "4.225%",
    localStack:
      "The state sales and use tax rate is 4.225%. Cities, counties, and certain districts may impose local sales and use taxes. Missouri publishes rate-change files and a rate map; rates can change on calendar quarters.",
    source: source(
      "Sales/Use Tax",
      "https://dor.mo.gov/taxation/business/tax-types/sales-use/",
      "Missouri Department of Revenue",
    ),
  },
  {
    name: "Montana",
    slug: "montana",
    stateRate: null,
    localStack:
      "Confirm whether a Montana location has a resort or local sales tax on the Montana Department of Revenue site. Montana is widely treated as having no general statewide retail sales tax; rely on the Department’s own pages for the current rule.",
    source: source("Montana Department of Revenue", "https://mtrevenue.gov/", "Montana Department of Revenue"),
  },
  {
    name: "Nebraska",
    slug: "nebraska",
    stateRate: "5.5%",
    localStack:
      "The Nebraska state sales and use tax rate is 5.5% (.055). Cities may add a local sales and use tax; the Department posts quarterly local rate-change notices. A Sales Tax Rate Finder is linked from the same page.",
    source: source(
      "Sales and Use Tax",
      "https://revenue.nebraska.gov/businesses/sales-and-use-tax",
      "Nebraska Department of Revenue",
    ),
  },
  {
    name: "Nevada",
    slug: "nevada",
    stateRate: null,
    localStack:
      "Confirm Nevada’s state sales and use tax rate and local (county) rates on the Nevada Department of Taxation sales and use tax library pages.",
    source: source(
      "Sales and Use Tax",
      "https://tax.nv.gov/TaxLibrary/Sales_and_Use_Tax/",
      "Nevada Department of Taxation",
    ),
  },
  {
    name: "New Hampshire",
    slug: "new-hampshire",
    stateRate: null,
    localStack:
      "Confirm New Hampshire’s tax types on the Department of Revenue Administration site. New Hampshire is widely treated as having no general retail sales tax; meals and rooms taxes are separate.",
    source: source(
      "New Hampshire Department of Revenue Administration",
      "https://www.revenue.nh.gov/",
      "New Hampshire Department of Revenue Administration",
    ),
  },
  {
    name: "New Jersey",
    slug: "new-jersey",
    stateRate: null,
    localStack:
      "Confirm New Jersey’s sales and use tax rate on the Division of Taxation site and Sales Tax Guide (S&U-4).",
    source: source(
      "Division of Taxation",
      "https://www.nj.gov/treasury/taxation/",
      "New Jersey Division of Taxation",
    ),
  },
  {
    name: "New Mexico",
    slug: "new-mexico",
    stateRate: null,
    localStack:
      "New Mexico’s Gross Receipts Tax is administered by the Taxation and Revenue Department. Confirm the current state and local gross receipts rates on the linked pages.",
    source: source(
      "Gross Receipts",
      "https://www.tax.newmexico.gov/businesses/gross-receipts/",
      "New Mexico Taxation and Revenue Department",
    ),
  },
  {
    name: "New York",
    slug: "new-york",
    stateRate: "4%",
    localStack:
      "Publication 718 lists “New York State only” at 4% and publishes combined state-plus-local rates by jurisdiction. Counties and cities add local sales tax; the publication prints the combined rate and reporting code for each place.",
    source: source(
      "Publication 718 — New York State Sales and Use Tax Rates by Jurisdiction (Effective March 1, 2025)",
      "https://www.tax.ny.gov/pdf/publications/sales/pub718.pdf",
      "New York State Department of Taxation and Finance",
    ),
  },
  {
    name: "North Carolina",
    slug: "north-carolina",
    stateRate: "4.75%",
    localStack:
      "NCDOR’s county table lists the total of the 4.75% state rate plus applicable local and transit rates. An asterisk marks rates that include a 0.50% transit tax. Effective July 1, 2026, Mecklenburg County levied an additional 1% local rate.",
    source: source(
      "Current Sales and Use Tax Rates",
      "https://www.ncdor.gov/taxes-forms/sales-and-use-tax/sales-and-use-tax-rates/current-sales-and-use-tax-rates",
      "North Carolina Department of Revenue",
    ),
  },
  {
    name: "North Dakota",
    slug: "north-dakota",
    stateRate: "5%",
    localStack:
      "The North Dakota sales tax rate is 5% for most retail sales. Cities and counties may levy local sales and use taxes. A sales tax rate lookup is linked from the Office of State Tax Commissioner site.",
    source: source(
      "Sales and Use Tax",
      "https://www.tax.nd.gov/business/sales-and-use-tax",
      "North Dakota Office of State Tax Commissioner",
    ),
  },
  {
    name: "Ohio",
    slug: "ohio",
    stateRate: "5.75%",
    localStack:
      "The state rate is 5.75%. Counties and regional transit authorities may add sales tax in 0.05% increments up to a stated maximum; the Department says the overall state, local, and transit rate cannot exceed 8.75%. County rates are listed on the Department of Taxation site.",
    source: source(
      "Sales & Use Tax",
      "https://tax.ohio.gov/business/ohio-business-taxes/sales-and-use",
      "Ohio Department of Taxation",
    ),
  },
  {
    name: "Oklahoma",
    slug: "oklahoma",
    stateRate: "4.5%",
    localStack:
      "Oklahoma sales tax is levied at 4.5% of gross receipts from taxable sales. Local jurisdictions may levy additional sales tax. A Sales and Use Tax Rate Locator is linked from the Oklahoma Tax Commission site.",
    source: source(
      "Sales & Use Tax",
      "https://oklahoma.gov/tax/businesses/sales-use-tax.html",
      "Oklahoma Tax Commission",
    ),
  },
  {
    name: "Oregon",
    slug: "oregon",
    stateRate: null,
    localStack:
      "Oregon’s Department of Revenue business tax list emphasizes income, corporate activity, and other taxes rather than a general retail sales tax. Confirm the current rule on the Department’s site before treating a location as sales-tax-free.",
    source: source(
      "Oregon Department of Revenue",
      "https://www.oregon.gov/dor/Pages/index.aspx",
      "Oregon Department of Revenue",
    ),
  },
  {
    name: "Pennsylvania",
    slug: "pennsylvania",
    stateRate: "6%",
    localStack:
      "The Pennsylvania sales tax rate is 6 percent. By law, a 1 percent local tax is added in Allegheny County, and a 2 percent local tax is added in Philadelphia.",
    source: source(
      "Sales, Use and Hotel Occupancy Tax",
      "https://www.revenue.pa.gov/TaxTypes/SUT/Pages/default.aspx",
      "Pennsylvania Department of Revenue",
    ),
  },
  {
    name: "Rhode Island",
    slug: "rhode-island",
    stateRate: null,
    localStack:
      "Confirm Rhode Island’s sales and use tax rate on the Division of Taxation site.",
    source: source("Rhode Island Division of Taxation", "https://tax.ri.gov/", "Rhode Island Division of Taxation"),
  },
  {
    name: "South Carolina",
    slug: "south-carolina",
    stateRate: "6%",
    localStack:
      "The statewide Sales & Use Tax rate is 6%. Counties and municipalities may add local sales taxes; the Department publishes county rate maps and notes when a county’s combined rate changes.",
    source: source(
      "Sales & Use Tax Index",
      "https://dor.sc.gov/tax/sales",
      "South Carolina Department of Revenue",
    ),
  },
  {
    name: "South Dakota",
    slug: "south-dakota",
    stateRate: "4.2%",
    localStack:
      "The state sales and use tax rate is 4.2%. Municipalities may impose additional tax. Rate charts and a sales tax rate lookup are linked from the Department of Revenue page.",
    source: source(
      "Sales & Use Tax",
      "https://dor.sd.gov/businesses/taxes/sales-use-tax/",
      "South Dakota Department of Revenue",
    ),
  },
  {
    name: "Tennessee",
    slug: "tennessee",
    stateRate: null,
    localStack:
      "Confirm Tennessee’s state sales and use tax rate and local option sales tax on the Department of Revenue site.",
    source: source(
      "Tennessee Department of Revenue",
      "https://www.tn.gov/revenue.html",
      "Tennessee Department of Revenue",
    ),
  },
  {
    name: "Texas",
    slug: "texas",
    stateRate: "6.25%",
    localStack:
      "Texas imposes a 6.25 percent state sales and use tax. Local taxing jurisdictions (cities, counties, special-purpose districts, and transit authorities) may impose up to 2 percent local sales and use tax, for a maximum combined rate of 8.25 percent. Use the Comptroller’s Sales Tax Rate Locator for an address.",
    source: source(
      "Sales and Use Tax",
      "https://comptroller.texas.gov/taxes/sales/",
      "Texas Comptroller of Public Accounts",
    ),
  },
  {
    name: "Utah",
    slug: "utah",
    stateRate: null,
    localStack:
      "Confirm Utah’s state sales and use tax rate and local option taxes on the Utah State Tax Commission site.",
    source: source("Utah State Tax Commission", "https://tax.utah.gov/", "Utah State Tax Commission"),
  },
  {
    name: "Vermont",
    slug: "vermont",
    stateRate: "6%",
    localStack:
      "Vermont Sales Tax is charged at 6% on retail sales of tangible personal property unless exempted. Use tax is imposed on the buyer at the same rate. Confirm any local option taxes on the Department of Taxes site.",
    source: source(
      "Sales and Use Tax",
      "https://tax.vermont.gov/business/sales-and-use-tax",
      "Vermont Department of Taxes",
    ),
  },
  {
    name: "Virginia",
    slug: "virginia",
    stateRate: "5.3%",
    localStack:
      "Virginia Tax lists a general sales tax rate of 5.3% for “Everywhere else,” with higher combined rates in named localities (6%, 6.3%, or 7%). Richmond City is listed at 6% with other Central Virginia localities. Download the rate and locality-code file from the same page for the full list.",
    source: source(
      "Retail Sales and Use Tax",
      "https://www.tax.virginia.gov/sales-and-use-tax",
      "Virginia Tax",
    ),
  },
  {
    name: "Washington",
    slug: "washington",
    stateRate: null,
    localStack:
      "Washington state and local sales and use tax rates vary by location. Confirm the combined rate on the Department of Revenue sales and use tax rate pages.",
    source: source(
      "Sales and use tax rates",
      "https://dor.wa.gov/taxes-rates/sales-and-use-tax-rates",
      "Washington State Department of Revenue",
    ),
  },
  {
    name: "West Virginia",
    slug: "west-virginia",
    stateRate: null,
    localStack:
      "Confirm West Virginia’s consumers sales and service tax rate and any local sales tax on the State Tax Department site.",
    source: source(
      "Sales and Use Tax",
      "https://tax.wv.gov/Business/SalesAndUseTax/Pages/SalesAndUseTax.aspx",
      "West Virginia State Tax Department",
    ),
  },
  {
    name: "Wisconsin",
    slug: "wisconsin",
    stateRate: "5%",
    localStack:
      "The Wisconsin sales tax is a 5% tax. Seventy counties have adopted a 0.5% county tax; Milwaukee County’s county tax is 0.9% (effective January 1, 2024). The city of Milwaukee also imposes a 2% city sales and use tax (effective January 1, 2024). Use the Wisconsin sales tax rate lookup for other addresses.",
    source: source(
      "Sales and Use Tax Rate FAQs",
      "https://www.revenue.wi.gov/Pages/FAQS/pcs-taxrates.aspx",
      "Wisconsin Department of Revenue",
    ),
  },
  {
    name: "Wyoming",
    slug: "wyoming",
    stateRate: null,
    localStack:
      "Confirm Wyoming’s state sales and use tax rate and local option taxes on the Department of Revenue site.",
    source: source("Wyoming Department of Revenue", "https://revenue.wyo.gov/", "Wyoming Department of Revenue"),
  },
];

const cities = [
  {
    name: "New York City",
    slug: "new-york-city",
    state: "New York",
    stateSlug: "new-york",
    combinedRate: "8.875%",
    combinedDisplay: "8⅞%",
    breakdown:
      "Publication 718 prints New York City at 8⅞ (reporting code 8081). The same publication lists “New York State only” at 4%. The 8⅞ figure is the combined state and local rate for the five boroughs.",
    notes:
      "Publication 718 is effective March 1, 2025 (revised 2/25). Bronx, Kings (Brooklyn), New York (Manhattan), Queens, and Richmond (Staten Island) all point to the New York City line.",
    source: source(
      "Publication 718 — New York State Sales and Use Tax Rates by Jurisdiction (Effective March 1, 2025)",
      "https://www.tax.ny.gov/pdf/publications/sales/pub718.pdf",
      "New York State Department of Taxation and Finance",
    ),
  },
  {
    name: "Los Angeles",
    slug: "los-angeles",
    state: "California",
    stateSlug: "california",
    combinedRate: "10.25%",
    breakdown:
      "CDTFA’s SalesTaxRates spreadsheet effective October 1, 2026 lists Los Angeles (City) at 0.1025, which is 10.25%. Los Angeles County is listed at the same 10.25%.",
    notes:
      "District taxes vary across Los Angeles County cities. Nearby cities on the same CDTFA file can be higher (for example Long Beach at 11.00%). Always confirm the delivery address on CDTFA’s rate tools.",
    source: source(
      "SalesTaxRates10-1-26.xlsx (Effective Sales and Use Tax Rates, October 2026)",
      "https://www.cdtfa.ca.gov/taxes-and-fees/SalesTaxRates10-1-26.xlsx",
      "California Department of Tax and Fee Administration",
    ),
  },
  {
    name: "Philadelphia",
    slug: "philadelphia",
    state: "Pennsylvania",
    stateSlug: "pennsylvania",
    combinedRate: "8%",
    breakdown:
      "Pennsylvania’s sales tax rate is 6 percent. By law, a 2 percent local tax is added to purchases made in Philadelphia, for a combined 8 percent.",
    notes:
      "The 1 percent Allegheny County local tax does not apply in Philadelphia; Philadelphia’s local add-on is the 2 percent figure on the Department of Revenue page.",
    source: source(
      "Sales, Use and Hotel Occupancy Tax",
      "https://www.revenue.pa.gov/TaxTypes/SUT/Pages/default.aspx",
      "Pennsylvania Department of Revenue",
    ),
  },
  {
    name: "San Diego",
    slug: "san-diego",
    state: "California",
    stateSlug: "california",
    combinedRate: "7.75%",
    breakdown:
      "CDTFA’s October 2026 rate file lists San Diego (City) at 0.0775, which is 7.75%. San Diego County is listed at the same 7.75%.",
    notes:
      "Other San Diego County cities on the same file run higher (for example Chula Vista at 8.75%).",
    source: source(
      "SalesTaxRates10-1-26.xlsx (Effective Sales and Use Tax Rates, October 2026)",
      "https://www.cdtfa.ca.gov/taxes-and-fees/SalesTaxRates10-1-26.xlsx",
      "California Department of Tax and Fee Administration",
    ),
  },
  {
    name: "San Jose",
    slug: "san-jose",
    state: "California",
    stateSlug: "california",
    combinedRate: "10.00%",
    breakdown:
      "CDTFA’s October 2026 rate file lists San Jose at 0.1, which is 10.00%. Santa Clara County’s county line on the same file is 9.75%.",
    notes:
      "Confirm later quarters on CDTFA’s current-rates page; local district taxes can change.",
    source: source(
      "SalesTaxRates10-1-26.xlsx (Effective Sales and Use Tax Rates, October 2026)",
      "https://www.cdtfa.ca.gov/taxes-and-fees/SalesTaxRates10-1-26.xlsx",
      "California Department of Tax and Fee Administration",
    ),
  },
  {
    name: "Charlotte",
    slug: "charlotte",
    state: "North Carolina",
    stateSlug: "north-carolina",
    combinedRate: "8.25%",
    breakdown:
      "NCDOR’s county table (effective July 1, 2026) lists Mecklenburg County at 8.25%*. The asterisk means the rate includes the 0.50% transit tax. Charlotte is in Mecklenburg County. The total is the 4.75% state rate plus applicable local and transit rates.",
    notes:
      "Effective July 1, 2026, Mecklenburg County levied an additional 1% local rate. Prepared meal taxes administered by local jurisdictions are not included in the NCDOR table.",
    source: source(
      "Current Sales and Use Tax Rates",
      "https://www.ncdor.gov/taxes-forms/sales-and-use-tax/sales-and-use-tax-rates/current-sales-and-use-tax-rates",
      "North Carolina Department of Revenue",
    ),
  },
  {
    name: "San Francisco",
    slug: "san-francisco",
    state: "California",
    stateSlug: "california",
    combinedRate: "8.625%",
    breakdown:
      "CDTFA’s October 2026 rate file lists San Francisco (City) and San Francisco County at 0.08625, which is 8.625%.",
    notes:
      "San Francisco is a consolidated city-county; the city and county lines match on this CDTFA file.",
    source: source(
      "SalesTaxRates10-1-26.xlsx (Effective Sales and Use Tax Rates, October 2026)",
      "https://www.cdtfa.ca.gov/taxes-and-fees/SalesTaxRates10-1-26.xlsx",
      "California Department of Tax and Fee Administration",
    ),
  },
  {
    name: "Indianapolis",
    slug: "indianapolis",
    state: "Indiana",
    stateSlug: "indiana",
    combinedRate: "7%",
    breakdown:
      "Indiana Department of Revenue says retailers must collect a seven percent sales tax. The sales tax overview does not describe a separate Indianapolis city sales tax on top of that seven percent.",
    notes:
      "Additional local registrations (food and beverage, lodging, and similar) can apply to specific activities; they are not the general merchandise sales tax rate.",
    source: source(
      "Sales Tax",
      "https://www.in.gov/dor/business-tax/sales-tax/",
      "Indiana Department of Revenue",
    ),
  },
  {
    name: "Detroit",
    slug: "detroit",
    state: "Michigan",
    stateSlug: "michigan",
    combinedRate: "6%",
    breakdown:
      "Michigan’s sales tax is 6% statewide. Treasury states Michigan does not allow city or local units to impose sales tax, so Detroit’s general merchandise sales tax rate matches the state rate.",
    notes:
      "Residential electricity, gas, and home heating fuels are taxed at 4% under the same Treasury page.",
    source: source(
      "Sales and Use Taxes",
      "https://www.michigan.gov/taxes/business-taxes/sales-use-tax",
      "Michigan Department of Treasury",
    ),
  },
  {
    name: "Louisville",
    slug: "louisville",
    state: "Kentucky",
    stateSlug: "kentucky",
    combinedRate: "6%",
    breakdown:
      "Kentucky Sales and Use Tax is 6 percent, and the Department of Revenue page states there are no local sales and use taxes. Louisville therefore uses the statewide 6% rate for general sales and use tax.",
    notes:
      "Other local fees or occupational taxes are outside the sales and use tax rate described on that page.",
    source: source(
      "Sales & Use Tax",
      "https://revenue.ky.gov/Business/Sales-Use-Tax/Pages/default.aspx",
      "Kentucky Department of Revenue",
    ),
  },
  {
    name: "Milwaukee",
    slug: "milwaukee",
    state: "Wisconsin",
    stateSlug: "wisconsin",
    combinedRate: "7.9%",
    breakdown:
      "Wisconsin’s state sales tax is 5%. Milwaukee County’s county tax is 0.9% (effective January 1, 2024). The city of Milwaukee imposes an additional 2% city sales and use tax (effective January 1, 2024). Adding those three figures from the Wisconsin Department of Revenue FAQ gives 7.9%.",
    notes:
      "The city of Milwaukee spans more than one county on the Department’s rate table footnotes; the 2% city tax applies to sales sourced to the city. Confirm edge addresses with the Wisconsin rate lookup.",
    source: source(
      "Sales and Use Tax Rate FAQs",
      "https://www.revenue.wi.gov/Pages/FAQS/pcs-taxrates.aspx",
      "Wisconsin Department of Revenue",
    ),
  },
  {
    name: "Fresno",
    slug: "fresno",
    state: "California",
    stateSlug: "california",
    combinedRate: "8.35%",
    breakdown:
      "CDTFA’s October 2026 rate file lists Fresno (City) at 0.0835, which is 8.35%.",
    notes:
      "Fresno County’s county line on the same file is 7.975%.",
    source: source(
      "SalesTaxRates10-1-26.xlsx (Effective Sales and Use Tax Rates, October 2026)",
      "https://www.cdtfa.ca.gov/taxes-and-fees/SalesTaxRates10-1-26.xlsx",
      "California Department of Tax and Fee Administration",
    ),
  },
  {
    name: "Sacramento",
    slug: "sacramento",
    state: "California",
    stateSlug: "california",
    combinedRate: "8.75%",
    breakdown:
      "CDTFA’s October 2026 rate file lists Sacramento (City) at 0.0875, which is 8.75%.",
    notes:
      "Sacramento County’s county line on the same file is 7.75%.",
    source: source(
      "SalesTaxRates10-1-26.xlsx (Effective Sales and Use Tax Rates, October 2026)",
      "https://www.cdtfa.ca.gov/taxes-and-fees/SalesTaxRates10-1-26.xlsx",
      "California Department of Tax and Fee Administration",
    ),
  },
  {
    name: "Atlanta",
    slug: "atlanta",
    state: "Georgia",
    stateSlug: "georgia",
    combinedRate: "8.9%",
    breakdown:
      "Georgia’s General Rate Chart effective October 1, 2026 through December 31, 2026 lists Fulton (Atlanta) at 8.9 and DeKalb (Atlanta) at 8.9. The chart states the state sales and use tax rate of 4% is included in jurisdiction rates (with named exceptions).",
    notes:
      "Atlanta also has a 1% Municipal Option Sales Tax (MOST) described on the Department of Revenue site; that local piece is part of how Atlanta’s combined rate is built on the chart. Special downtown codes 803 and 805 are listed separately at 3.9% on the same chart.",
    source: source(
      "General Rate Chart — Effective October 1, 2026 through December 31, 2026",
      "https://dor.georgia.gov/document/document/general-rate-chart-effective-october-1-2026-through-december-31-2026/download",
      "Georgia Department of Revenue",
    ),
  },
  {
    name: "Raleigh",
    slug: "raleigh",
    state: "North Carolina",
    stateSlug: "north-carolina",
    combinedRate: "7.25%",
    breakdown:
      "NCDOR’s county table (effective July 1, 2026) lists Wake County at 7.25%*. The asterisk means the rate includes the 0.50% transit tax. Raleigh is in Wake County.",
    notes:
      "Prepared meal taxes administered locally are excluded from the NCDOR table.",
    source: source(
      "Current Sales and Use Tax Rates",
      "https://www.ncdor.gov/taxes-forms/sales-and-use-tax/sales-and-use-tax-rates/current-sales-and-use-tax-rates",
      "North Carolina Department of Revenue",
    ),
  },
  {
    name: "Long Beach",
    slug: "long-beach",
    state: "California",
    stateSlug: "california",
    combinedRate: "11.00%",
    breakdown:
      "CDTFA’s October 2026 rate file lists Long Beach at 0.11, which is 11.00%.",
    notes:
      "Long Beach’s rate is higher than the City of Los Angeles line (10.25%) on the same file.",
    source: source(
      "SalesTaxRates10-1-26.xlsx (Effective Sales and Use Tax Rates, October 2026)",
      "https://www.cdtfa.ca.gov/taxes-and-fees/SalesTaxRates10-1-26.xlsx",
      "California Department of Tax and Fee Administration",
    ),
  },
  {
    name: "Virginia Beach",
    slug: "virginia-beach",
    state: "Virginia",
    stateSlug: "virginia",
    combinedRate: "6%",
    breakdown:
      "Virginia Tax lists Virginia Beach with other Hampton Roads localities in the 6% general sales tax rate group.",
    notes:
      "Grocery tax and special rates for aircraft, watercraft, and motor vehicles are listed separately on the same page.",
    source: source(
      "Retail Sales and Use Tax",
      "https://www.tax.virginia.gov/sales-and-use-tax",
      "Virginia Tax",
    ),
  },
  {
    name: "Oakland",
    slug: "oakland",
    state: "California",
    stateSlug: "california",
    combinedRate: "10.75%",
    breakdown:
      "CDTFA’s October 2026 rate file lists Oakland at 0.1075, which is 10.75%.",
    notes:
      "Alameda County’s county line on the same file is 10.25%.",
    source: source(
      "SalesTaxRates10-1-26.xlsx (Effective Sales and Use Tax Rates, October 2026)",
      "https://www.cdtfa.ca.gov/taxes-and-fees/SalesTaxRates10-1-26.xlsx",
      "California Department of Tax and Fee Administration",
    ),
  },
  {
    name: "Bakersfield",
    slug: "bakersfield",
    state: "California",
    stateSlug: "california",
    combinedRate: "8.25%",
    breakdown:
      "CDTFA’s October 2026 rate file lists Bakersfield at 0.0825, which is 8.25%.",
    notes:
      "Confirm later quarters on CDTFA’s current-rates page.",
    source: source(
      "SalesTaxRates10-1-26.xlsx (Effective Sales and Use Tax Rates, October 2026)",
      "https://www.cdtfa.ca.gov/taxes-and-fees/SalesTaxRates10-1-26.xlsx",
      "California Department of Tax and Fee Administration",
    ),
  },
  {
    name: "Pittsburgh",
    slug: "pittsburgh",
    state: "Pennsylvania",
    stateSlug: "pennsylvania",
    combinedRate: "7%",
    breakdown:
      "Pennsylvania’s sales tax rate is 6 percent. By law, a 1 percent local tax is added to purchases made in Allegheny County. Pittsburgh is in Allegheny County, so the combined rate described on that page is 7 percent.",
    notes:
      "Philadelphia’s local add-on is 2 percent, not the Allegheny County 1 percent.",
    source: source(
      "Sales, Use and Hotel Occupancy Tax",
      "https://www.revenue.pa.gov/TaxTypes/SUT/Pages/default.aspx",
      "Pennsylvania Department of Revenue",
    ),
  },
  {
    name: "Richmond",
    slug: "richmond",
    state: "Virginia",
    stateSlug: "virginia",
    combinedRate: "6%",
    breakdown:
      "Virginia Tax lists Richmond City with Central Virginia localities (Charles City, Chesterfield, Goochland, Hanover, Henrico, New Kent, and Powhatan) in the 6% general sales tax rate group.",
    notes:
      "The statewide “Everywhere else” rate on the same page is 5.3%.",
    source: source(
      "Retail Sales and Use Tax",
      "https://www.tax.virginia.gov/sales-and-use-tax",
      "Virginia Tax",
    ),
  },
];

const faq = [
  {
    question: "Is a state sales tax rate the same as what I pay at the register?",
    answer:
      "Not always. Many states let cities, counties, transit agencies, or special districts add local sales taxes. The register rate is usually the state rate plus those local pieces for the delivery or sale location. Where a state forbids local sales tax, the state rate is the rate.",
  },
  {
    question: "Why are some large cities missing from the city list?",
    answer:
      "FiscalHour only publishes a city page when an official state revenue page or rate file prints a combined rate for that city or its county. Cities that only appear in an interactive ZIP or address locator are left out until a printable official figure is available.",
  },
  {
    question: "Is this tax advice?",
    answer:
      "No. These pages are a sourced reference to official rate publications. They are not tax, legal, or accounting advice. If a figure matters for a return or a price, confirm it on the linked revenue department page or rate locator.",
  },
  {
    question: "How often are the rates checked?",
    answer:
      "Each page shows the date FiscalHour last checked its sources. Sales tax rates can change on calendar quarters or other dates set by statute. If the linked agency page and this guide disagree, use the agency page.",
  },
];


const verifiedStateCount = states.filter((row) => row.stateRate).length;
const verifiedCityCount = cities.filter((row) => row.combinedRate).length;

export default {
  checked: CHECKED,
  checkedDisplay: "December 31, 2026",
  states,
  cities,
  faq,
  verifiedStateCount,
  verifiedCityCount,
  hubUrl: "/sales-tax/",
  statesUrl: "/sales-tax/states/",
  citiesUrl: "/sales-tax/cities/",
};
