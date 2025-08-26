export enum SupplierTypeEnum {
	PRINCIPAL = "Principal",
	MANUFACTURER = "Manufacturer",
	PRINCIPAL_MANUFACTURER = "Principal/Manufacturer"
}

export enum TeamsPositionEnum {
	CHAIRMAN = "Chairman",
	COMMITTEE = "Committee",
	CHAIRMAN_SECRETARY = "Chairman and Secretary"
}

export enum InventoryTypeEnum {
	MEDICINE = "Medicine",
	SUPLLY = "Supply",
	EQUIPMENT_AN_ASSET = "Equipment & Asset",
	SERVICE = "Service",
  CONSUMABLE = "Consumable"
}

export enum StockTypeEnum {
	MAIN = "Main",
	SUB = "Sub",
	CONSUME = "Consume",
}

export enum ExpireCountTypeEnum {
	SIX_MONTH = "6 Month",
	ONE_YEAR = "1 Year",
	TWO_YEAR = "2 Year",
}

export enum InventoryLocation {
  LOCAL = 'local',
  OVERSEAS = 'oversea'
}

export enum InventoryTransferListTypeEnum {
	ONGOING = "ongoing",
	COMPLETE = "complete",
}