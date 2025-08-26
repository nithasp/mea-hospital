import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
	name: "isExistsInArray",
	standalone: true
})
export class IsExistsInArrayPipe implements PipeTransform {
	transform(value: Array<any>, key: string, expectedValue?: any): boolean {
		if (!value || !value.length) {
      return true
		}

    const isExists: boolean = value.some(element => expectedValue ? element[key] = expectedValue : element[key])

    return isExists
	}
}
