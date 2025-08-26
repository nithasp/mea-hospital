import { Pipe, PipeTransform } from "@angular/core";

@Pipe({
	name: "getDeptUnique",
	standalone: true
})
export class GetDeptUniquePipe implements PipeTransform {
	transform(events: any[], key: string): any[] {
		const uniqueKeys = new Set();
		const uniqueItems: any[] = [];

		events.forEach(event => {
			// @ts-ignore
			event.meta.headerDept.forEach((position: { departments: any[] }) => {
				position.departments.forEach(item => {
					if (!uniqueKeys.has(item[key])) {
						uniqueKeys.add(item[key]);
						uniqueItems.push(item);
					}
				});
			});
		});

		return uniqueItems;
	}
}
