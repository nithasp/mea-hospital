import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { CorpPharmacyItemViewModel } from "@shared/models/view/corp-pharmacy-item.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";

@Component({
	selector: "app-pharmacy-view-medical-condition",
	templateUrl: "./pharmacy-view-medical-condition.component.html",
	styleUrls: ["./pharmacy-view-medical-condition.component.scss"],
	standalone: true,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }],
	imports: [CommonModule, TranslocoModule, IsEmptyPipe, ChipStatusComponent, ChipSetComponent]
})
export class PharmacyViewMedicalConditionComponent {
	@Input() viewModalData: CorpPharmacyItemViewModel;
	public statusEnum = StatusEnum;
}
