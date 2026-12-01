import { Pipe, PipeTransform } from "@angular/core";

@Pipe({ name: "squareBmi" })
export class SquareBmiPipe implements PipeTransform {
	transform(value: number, decimalPlaces: number = 2): number {
		return parseFloat(value.toFixed(decimalPlaces));
	}
}
