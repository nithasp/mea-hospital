import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
	name: "sumArrayNumber",
	standalone: true
})
export class SumArrayNumberPipe implements PipeTransform {
	transform(value: number[], args?: any): any {
		return value.reduce((a, b) => a + b);
	}
}
