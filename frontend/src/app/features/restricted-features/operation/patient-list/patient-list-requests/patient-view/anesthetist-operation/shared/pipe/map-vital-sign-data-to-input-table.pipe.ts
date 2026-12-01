import { Pipe, PipeTransform } from "@angular/core";
import { IAnesthetistOperationVitalSignValue } from "../ui/models/forms";
import { IVitalSignInputTableInput } from "../ui/models/common";

@Pipe({
	name: "mapVitalSignDataToInputTable",
	standalone: true
})
export class MapVitalSignDataToInputTablePipe implements PipeTransform {
	transform(
		vitalSignData: Partial<IAnesthetistOperationVitalSignValue>[] | null,
		args?: any
	): IVitalSignInputTableInput {
		if (!vitalSignData) {
			return {
				vitalSignData: []
			};
		}

		const res: IVitalSignInputTableInput["vitalSignData"] = vitalSignData?.map(element => {
			const vitalSignInputData: IVitalSignInputTableInput["vitalSignData"][0] = {
				vitalSignId: element.vitalSignId ?? null,
				time: element.time ?? null,
				systolic: element.systolic ?? null,
				pulseRate: element.pulseRate ?? null,
				temperature: element.temperature ?? null,
				respiratoryRate: element.respiratoryRate ?? null,
				o2Sat: element.o2Sat ?? null,
				spo2: element.spo2 ?? null,
				note: element.note ?? null,
				customFields: element["customFields"] ?? null
			};

			return vitalSignInputData;
		});

		return {
			vitalSignData: res
		};
	}
}
