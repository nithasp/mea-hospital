import { Pipe, PipeTransform } from "@angular/core";

@Pipe({ name: "squareBsa" })
export class SquarePipe implements PipeTransform {
	transform(value: number): number {
		return Math.sqrt(value);
	}
}
