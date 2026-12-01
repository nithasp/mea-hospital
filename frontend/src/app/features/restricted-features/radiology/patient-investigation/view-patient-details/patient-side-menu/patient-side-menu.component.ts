import { NgForOf, NgIf } from "@angular/common";
import { Component, Input } from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";
import { PatientReviewComponent } from "@shared/components/feature/patient-review/patient-review.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";

interface Menu {
	name: string;
	link: string;
}

@Component({
	selector: "app-patient-side-menu",
	standalone: true,
	imports: [IconComponent, PatientReviewComponent, RouterLinkActive, RouterLink, NgForOf, LoaderContentComponent, NgIf],
	templateUrl: "./patient-side-menu.component.html",
	styleUrl: "./patient-side-menu.component.scss"
})
export class PatientSideMenuComponent {
	@Input() patientUUID: string;
	@Input() visitUUID: string;
	@Input() isLoading = false;

	@Input() menus: Menu[] = [];
}
