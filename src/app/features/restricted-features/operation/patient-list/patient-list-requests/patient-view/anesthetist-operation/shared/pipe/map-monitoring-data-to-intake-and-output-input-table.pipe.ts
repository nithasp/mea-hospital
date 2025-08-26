import { Pipe, PipeTransform } from "@angular/core";
import { IMonitoringInputTableForm } from "../ui/models/forms";
import { FormGroup } from "@angular/forms";
import { IIntakeAndOutputInputTableInput } from "../ui/models/common";

@Pipe({
	name: "mapMonitoringDataToIntakeAndOutputInputTable",
	standalone: true
})
export class MapMonitoringDataToIntakeAndOutputInputTablePipe implements PipeTransform {
	transform(
		intakeValue: FormGroup<IMonitoringInputTableForm>["value"] | null,
		outputValue: FormGroup<IMonitoringInputTableForm>["value"] | null
	): IIntakeAndOutputInputTableInput | null {
    if (!intakeValue && !outputValue) {
      return null;
    }

		const mapElement = (element: any) => ({ data: element.data!, values: element.values as any });

    const res: IIntakeAndOutputInputTableInput = {
        intake: {
            times: intakeValue?.times?.slice() ?? [],
            dataList: (intakeValue?.dataList ?? []).map(mapElement)
        },
        outputData: {
            times: outputValue?.times?.slice() ?? [],
            dataList: (outputValue?.dataList ?? []).map(mapElement)
        }
    };

		return res;
	}
}
