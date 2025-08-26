import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
	name: "isEmpty",
	standalone: true
})
export class IsEmptyPipe implements PipeTransform {
	transform(value: any, placeholder: string = "-"): any {
		return value || placeholder;
	}
}
