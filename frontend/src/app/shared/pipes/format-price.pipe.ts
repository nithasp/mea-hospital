import { Pipe, PipeTransform } from "@angular/core";
import { CURRENCY_SYMBOL } from "@shared/constants/utility";

@Pipe({
	name: "formatPrice",
	standalone: true
})
export class PricePipe implements PipeTransform {
	transform(
		value: string | number,
		decimalPlaces: number = 2,
		showCurrency: boolean | undefined = undefined,
		currency: string = CURRENCY_SYMBOL
	): string {
		let price: number;

		if (typeof value === "string") {
			price = parseFloat(value);
		} else if (typeof value === "number") {
			price = value;
		} else {
			return "-";
		}

		if (isNaN(price)) {
			return "-";
		}

		const formattedPrice = price.toFixed(decimalPlaces);

		return showCurrency ? `${currency} ${formattedPrice}` : formattedPrice;
	}
}
