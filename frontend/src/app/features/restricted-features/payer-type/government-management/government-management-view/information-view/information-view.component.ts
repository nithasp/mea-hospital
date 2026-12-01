import { Component, Input, OnInit } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { GovernmentManagementViewModel } from "@shared/models/view/government-management.view";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-information-view",
	templateUrl: "./information-view.component.html",
	styleUrls: ["./information-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "payerGovernmentManagement" }]
})
export class InformationViewComponent {
	@Input() viewModalData: GovernmentManagementViewModel;
	public statusEnum = StatusEnum;
}
