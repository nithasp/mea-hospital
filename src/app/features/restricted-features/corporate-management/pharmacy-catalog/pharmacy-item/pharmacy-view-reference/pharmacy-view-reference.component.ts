import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { CorpPharmacyItemViewModel } from "@shared/models/view/corp-pharmacy-item.view";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";

@Component({
	selector: "app-pharmacy-view-reference",
	templateUrl: "./pharmacy-view-reference.component.html",
	styleUrls: ["./pharmacy-view-reference.component.scss"],
	standalone: true,
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }],
	imports: [CommonModule, TranslocoModule, IsEmptyPipe, ChipSetComponent]
})
export class PharmacyViewReferenceComponent {
	@Input() viewModalData: CorpPharmacyItemViewModel;
	public statusEnum = StatusEnum;
}
