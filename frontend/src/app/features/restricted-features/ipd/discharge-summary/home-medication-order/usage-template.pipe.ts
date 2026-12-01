import { Pipe, PipeTransform } from "@angular/core";
import { IChipSet } from "@ui/chips/chips.interfaces";

@Pipe({
	name: "usageTemplateIconChips",
	standalone: true
})
export class UsageTemplateIconChipsPipe implements PipeTransform {
	transform(values: Array<string>) {
		const chips: Array<IChipSet> = [];

		for (const value of values) {
			const chip: IChipSet = {
				id: 0,
				value
			};
			chips.push(chip);
		}

		return chips;
	}
}
