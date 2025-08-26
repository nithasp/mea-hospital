import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { CorpPharmacyItemViewModel } from "@shared/models/view/corp-pharmacy-item.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";

@Component({
	selector: "app-pharmacy-view-drug-group",
	templateUrl: "./pharmacy-view-drug-group.component.html",
	styleUrls: ["./pharmacy-view-drug-group.component.scss"],
	standalone: true,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }],
	imports: [CommonModule, TranslocoModule, IsEmptyPipe, ChipSetComponent]
})
export class PharmacyViewDrugGroupComponent {
	@Input() viewModalData: CorpPharmacyItemViewModel;
}
