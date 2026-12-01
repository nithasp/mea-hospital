import { Component, Input } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { SeasonTypeEnum } from "@shared/enums/season-type.enum";
import { AddHealthSeasonTabForm } from "../../core/models/forms/add-health-season-tab.form";
import { convertDateTimeToBuddhistFormat } from "@shared/functions";
import { DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";

@Component({
	selector: "app-health-detail-form-tab-view",
	templateUrl: "./health-detail-form-tab-view.component.html",
	styleUrls: ["./health-detail-form-tab-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})
export class HealthDetailFormTabViewComponent extends BaseComponent {
	@Input() formGroup: FormGroup<AddHealthSeasonTabForm> | FormGroup<AddHealthSeasonTabForm>;
	@Input() seasonId: string | null;
	@Input() seasonTypeValue = SeasonTypeEnum.Single;

	seasonTypeEnum = SeasonTypeEnum;

	getDivisionListName() {
		return this.formGroup.value.divisionList_name?.map(item => item.value).join(", ");
	}

	convertDateTimeToBuddhistFormat(dateValue: Date) {
		return convertDateTimeToBuddhistFormat(dateValue, DAYJS_DATE_FORMAT_SLASH);
	}
}
