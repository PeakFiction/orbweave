#!/usr/bin/env python3
"""Builds a small workbook of INVENTED data, laid out exactly as tools/sheet_to_orbweave.py expects.
Used only by test/converter.test.js. Usage: make_dummy_workbook.py <out.xlsx>"""
import os, sys, importlib.util
sys.dont_write_bytecode = True
import openpyxl
from openpyxl.utils import column_index_from_string

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("conv", os.path.join(here, "..", "tools", "sheet_to_orbweave.py"))
conv = importlib.util.module_from_spec(spec)
spec.loader.exec_module(conv)

wb = openpyxl.Workbook()
wb.remove(wb.active)
sheets = {}
for key, spec_ in conv.TABS.items():
    ws = wb.create_sheet(spec_["tab"])
    for letter, header, role in spec_["cols"]:
        ws.cell(spec_["hdr"], column_index_from_string(letter), header)
    sheets[key] = (ws, spec_)


def put(key, row, **vals):
    ws, spec_ = sheets[key]
    r = spec_["hdr"] + row
    for letter, header, role in spec_["cols"]:
        if header in vals:
            ws.cell(r, column_index_from_string(letter), vals[header])


put("abb", 1, **{"No": 1, "Application Building Block": "Order Handling", "Description": "Takes and matches orders"})
put("abb", 2, **{"No": 2, "Application Building Block": "Settlement", "Description": "Clears and settles"})
put("sg", 1, **{"No": 1, "System Group Name": "Core Platform", "Description": "Core systems", "Area": "HQ"})
put("sg", 2, **{"No": 2, "System Group Name": "Back Office", "Description": "Support systems", "Area": "HQ"})
put("ag", 1, **{"No": 1, "Application Group Code": "ORDERS", "Short Description": "Order system", "Status": "Active",
                "EA Status": "Baseline", "System Group": "Core Platform", "Architecture Building Block": "Order Handling",
                "Vendor": "Acme"})
put("ag", 2, **{"No": 2, "Application Group Code": "CLEARING", "Short Description": "Clearing system", "Status": "Retired",
                "EA Status": "Target state", "System Group": "Back Office", "Architecture Building Block": "Settlement"})
put("ag", 3, **{"No": 3, "Application Group Code": "REPORTS", "Short Description": "Reporting", "Status": "Active",
                "System Group": "Back Office", "Architecture Building Block": "Not In The Tab"})
put("app", 1, **{"No": 1, "System Group": "Core Platform", "Application Group": "ORDERS", "Application": "Order Gateway",
                 "Application Description": "Front door for orders", "Status": "Live"})
put("app", 2, **{"No": 2, "System Group": "Core Platform", "Application Group": "ORDERS", "Application": "Matching Engine",
                 "Status": "Active"})
put("app", 3, **{"No": 3, "System Group": "Back Office", "Application Group": "CLEARING", "Application": "CLEARING",
                 "Application Description": "Same name as its group", "Status": "Active"})
put("inter", 1, **{"Application Group": "ORDERS", "Application Name": "Matching Engine", "Application (Data Source)": "Order Gateway",
                   "App Group (Data Source)": "ORDERS", "Service Name Source": "NewOrder", "Communication Type": "API"})
put("inter", 2, **{"Application Group": "CLEARING", "Application Name": "CLEARING", "Application (Data Source)": "Matching Engine",
                   "App Group (Data Source)": "ORDERS", "Service Name Source": "Trades", "Communication Type": "File"})
put("trig", 1, **{"Application Group": "CLEARING", "Application Target": "CLEARING", "Application": "Matching Engine",
                  "Application (Process Trigger)": "ORDERS", "Trigger Name (Nama Job/Task)": "End of day clearing",
                  "Process / Activity": "Runs after close"})
wb.save(sys.argv[1])
