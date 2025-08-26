import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
	name: "isEmpty"
})
export class IsEmptyPipe implements PipeTransform {
	transform(value: any, placeholderText = "-"): string {
		return !value || (Array.isArray(value) && !value.length) ? placeholderText : value;
	}
}
