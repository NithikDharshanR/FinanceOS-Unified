"""
Layer 1 — Schemas for AdventureWorks Tables (ERP & CRM)
"""
from typing import Dict, List

TABLE_SCHEMAS: Dict[str, List[str]] = {
    "SalesOrderHeader": [
        "SalesOrderID", "RevisionNumber", "OrderDate", "DueDate", "ShipDate", "Status",
        "OnlineOrderFlag", "SalesOrderNumber", "PurchaseOrderNumber", "AccountNumber",
        "CustomerID", "SalesPersonID", "TerritoryID", "BillToAddressID", "ShipToAddressID",
        "ShipMethodID", "CreditCardID", "CreditCardApprovalCode", "CurrencyRateID",
        "SubTotal", "TaxAmt", "Freight", "TotalDue", "Comment", "rowguid", "ModifiedDate"
    ],
    "SalesOrderDetail": [
        "SalesOrderID", "SalesOrderDetailID", "CarrierTrackingNumber", "OrderQty",
        "ProductID", "SpecialOfferID", "UnitPrice", "UnitPriceDiscount", "LineTotal",
        "rowguid", "ModifiedDate"
    ],
    "PurchaseOrderHeader": [
        "PurchaseOrderID", "RevisionNumber", "Status", "EmployeeID", "VendorID",
        "ShipMethodID", "OrderDate", "ShipDate", "SubTotal", "TaxAmt", "Freight",
        "TotalDue", "ModifiedDate"
    ],
    "PurchaseOrderDetail": [
        "PurchaseOrderID", "PurchaseOrderDetailID", "DueDate", "OrderQty", "ProductID",
        "UnitPrice", "LineTotal", "ReceivedQty", "RejectedQty", "StockedQty", "ModifiedDate"
    ],
    "Vendor": [
        "BusinessEntityID", "AccountNumber", "Name", "CreditRating",
        "PreferredVendorStatus", "ActiveFlag", "PurchasingWebServiceURL", "ModifiedDate"
    ],
    "Product": [
        "ProductID", "Name", "ProductNumber", "MakeFlag", "FinishedGoodsFlag",
        "Color", "SafetyStockLevel", "ReorderPoint", "StandardCost", "ListPrice",
        "Size", "SizeUnitMeasureCode", "WeightUnitMeasureCode", "Weight",
        "DaysToManufacture", "ProductLine", "Class", "Style", "ProductSubcategoryID",
        "ProductModelID", "SellStartDate", "SellEndDate", "DiscontinuedDate",
        "rowguid", "ModifiedDate"
    ],
    "ProductCategory": [
        "ProductCategoryID", "Name", "rowguid", "ModifiedDate"
    ],
    "ProductSubcategory": [
        "ProductSubcategoryID", "ProductCategoryID", "Name", "rowguid", "ModifiedDate"
    ],
    "ProductInventory": [
        "ProductID", "LocationID", "Shelf", "Bin", "Quantity", "rowguid", "ModifiedDate"
    ],
    "WorkOrder": [
        "WorkOrderID", "ProductID", "OrderQty", "StockedQty", "ScrappedQty",
        "StartDate", "EndDate", "DueDate", "ScrapReasonID", "ModifiedDate"
    ],
    "WorkOrderRouting": [
        "WorkOrderID", "ProductID", "OperationSequence", "LocationID",
        "ScheduledStartDate", "ScheduledEndDate", "ActualStartDate", "ActualEndDate",
        "ActualResourceHrs", "PlannedCost", "ActualCost", "ModifiedDate"
    ],
    "BillOfMaterials": [
        "BillOfMaterialsID", "ProductAssemblyID", "ComponentID", "StartDate", "EndDate",
        "UnitMeasureCode", "BOMLevel", "PerAssemblyQty", "ModifiedDate"
    ],
    "Employee": [
        "BusinessEntityID", "NationalIDNumber", "LoginID", "OrganizationNode",
        "OrganizationLevel", "JobTitle", "BirthDate", "MaritalStatus", "Gender",
        "HireDate", "SalariedFlag", "VacationHours", "SickLeaveHours", "CurrentFlag",
        "rowguid", "ModifiedDate"
    ],
    "Department": [
        "DepartmentID", "Name", "GroupName", "ModifiedDate"
    ],
    "EmployeePayHistory": [
        "BusinessEntityID", "RateChangeDate", "Rate", "PayFrequency", "ModifiedDate"
    ],
    "CurrencyRate": [
        "CurrencyRateID", "CurrencyRateDate", "FromCurrencyCode", "ToCurrencyCode",
        "AverageRate", "EndOfDayRate", "ModifiedDate"
    ],
    "SalesTerritory": [
        "TerritoryID", "Name", "CountryRegionCode", "Group", "SalesYTD",
        "SalesLastYear", "CostYTD", "CostLastYear", "rowguid", "ModifiedDate"
    ],
    "Customer": [
        "CustomerID", "PersonID", "StoreID", "TerritoryID", "AccountNumber",
        "rowguid", "ModifiedDate"
    ],
    "Store": [
        "BusinessEntityID", "Name", "SalesPersonID", "Demographics", "rowguid", "ModifiedDate"
    ],
    "SalesPerson": [
        "BusinessEntityID", "TerritoryID", "SalesQuota", "Bonus", "CommissionPct",
        "SalesYTD", "SalesLastYear", "rowguid", "ModifiedDate"
    ],
    "ScrapReason": [
        "ScrapReasonID", "Name", "ModifiedDate"
    ],
    "SalesReason": [
        "SalesReasonID", "Name", "ReasonType", "ModifiedDate"
    ]
}
