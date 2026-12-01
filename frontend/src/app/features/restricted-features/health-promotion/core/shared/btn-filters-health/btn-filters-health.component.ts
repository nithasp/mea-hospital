import { CommonModule } from "@angular/common";
import { Component, Input } from "@angular/core";
import { TRANSLOCO_SCOPE, TranslocoModule } from "@jsverse/transloco";
import { ButtonComponent } from "@ui/button/button.component";
import { IconComponent } from "@ui/icon/icon.component";

@Component({
	selector: "app-btn-filters-health",
	templateUrl: "./btn-filters-health.component.html",
	styleUrls: ["./btn-filters-health.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "cms" }],
	standalone: true,
	imports: [
		CommonModule,
		TranslocoModule,
		ButtonComponent,
		IconComponent
		// PopoverModule,
		// FiltersComboTabComponent,
		// ContentViewComponent
	]
})
export class BtnFiltersHealthComponent {
	@Input() count: number = 0;
	@Input() isOpen: boolean = false;

	toggleFilter() {
		this.isOpen = !this.isOpen;
	}
}
