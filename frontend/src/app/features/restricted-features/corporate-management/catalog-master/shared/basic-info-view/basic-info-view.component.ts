import { Component, Input } from "@angular/core";
import { CommonModule } from "@angular/common";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";

@Component({
	selector: "app-basic-info-view",
	standalone: true,
	imports: [CommonModule, TranslocoModule, IsEmptyPipe],
	templateUrl: "./basic-info-view.component.html",
	styleUrls: ["./basic-info-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class BasicInfoViewComponent {
	@Input() catalog_desc: string;
	@Input() catalog_desc_local: string;
}
