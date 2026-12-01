export enum IPDPharmacyStatusEnum {
	OPEN = "Open",
	VERIFY = "Verify",
	PREPARE = "Prepare",
	DISPENSE = "Dispense",
	COMPLETED = "Completed",
	CANCELED = "Canceled",
	PASS_TO = "Pass to",
  PASS_FROM = "Pass from",
  RETURN = "Return"
}

export enum IPDPharmacyCategoryEnum {
	SUPPLY = "Supply",
  MEDICATION = "Medication"
}

export enum IPDPharmacyActionEnum {
  VERIFY = 'verify',
  CANCEL = 'cancel',
  PREPARE = 'prepare',
  PRINT_STICKER = "print_sticker",
  REVERT_TO_OPEN = "revert_to_open",
  DISPENSE = "dispense",
  RETURN_MEDICINES ="return_medicines",
  CANCEL_RETURN = "cancel_return"

}
