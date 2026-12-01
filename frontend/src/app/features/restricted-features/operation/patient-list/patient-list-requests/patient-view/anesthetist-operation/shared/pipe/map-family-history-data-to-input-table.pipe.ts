import { Pipe, PipeTransform } from "@angular/core";
import { IFamilyHistoryInputTableInput } from "../ui/models/common";

@Pipe({
	name: "mapFamilyHistoryDataToInputTable",
  standalone: true
})
export class MapFamilyHistoryDataToInputTablePipe implements PipeTransform {
	transform(value: string[] | null, args?: any): IFamilyHistoryInputTableInput {
		if (!value) {
			return {
				diseaseList: []
			};
		}

		return {
      diseaseList: value
    };
	}
}
