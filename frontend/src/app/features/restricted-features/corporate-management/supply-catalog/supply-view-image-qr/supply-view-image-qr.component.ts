import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { formatChipset } from "@shared/functions/utility.functions";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	standalone: true,
	selector: "app-supply-view-image-qr",
	templateUrl: "./supply-view-image-qr.component.html",
	styleUrls: ["./supply-view-image-qr.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpSupplyCatalog" }],
	imports: [CommonModule, TranslocoModule, IsEmptyPipe, ChipSetComponent, IconComponent]
})
export class SupplyViewImageQrComponent {
	@Input() imageModel: any;
	@Input() qrCodeModel: any;

	public formatKeyWords(row: any) {
		return formatChipset(row.search_keyword ?? []);
	}

	public getChipDisplayCount(chipData: [] | any) {
		return chipData?.length ?? 1;
	}
}
