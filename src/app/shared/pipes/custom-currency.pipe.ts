import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
	name: "customCurrency",
	standalone: true
})
export class CustomCurrencyPipe implements PipeTransform {
	transform(value: number): string {
		if (value === null || value === undefined) {
			return "";
		}

		const formattedValue = new Intl.NumberFormat("en-US", {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
		}).format(value);

		return `${formattedValue}.-`;
	}
}
