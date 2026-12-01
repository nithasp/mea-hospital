import { VatTypeEnum } from "@shared/enums/vat-type.enum";
import { toFixed } from "./utility.functions";

export function getDiscountPerBill(
	subTotal: number,
	vatPercent: number,
	discountRatePerBill: number,
	vatType: VatTypeEnum
) {
	switch (vatType) {
		case VatTypeEnum.INCLUDE: {
			return Number(toFixed((subTotal / (1 + vatPercent / 100)) * (discountRatePerBill / 100), 2));
		}
		case VatTypeEnum.NOT_INCLUDE:
		case VatTypeEnum.EXEMPT: {
			return Number(toFixed(subTotal * (discountRatePerBill / 100), 2));
		}
	}
}

export function getNetTotal(subTotal: number, discount: number, originalVatAmount: number, vatType: VatTypeEnum) {
	switch (vatType) {
		case VatTypeEnum.INCLUDE: {
			return Number(toFixed(subTotal - discount - originalVatAmount, 2));
		}
		case VatTypeEnum.NOT_INCLUDE:
		case VatTypeEnum.EXEMPT: {
			return Number(toFixed(subTotal - discount, 2));
		}
	}
}

export function getOriginalVat(subTotal: number, vatPercent: number) {
	return Number(toFixed(subTotal - subTotal / (1 + vatPercent / 100), 2));
}

export function getVatAmount(
	netTotal: number,
	vatPercent: number,
	subtotal: number,
	discountRatePerBillStatus: boolean
) {
	return discountRatePerBillStatus ? Number(toFixed(netTotal * (vatPercent / 100), 2)) : subtotal - netTotal;
}

export function getVatPercent(grandTotal: number, vatAmount: number) {
	return Number(toFixed((vatAmount / grandTotal) * 100, 2));
}
