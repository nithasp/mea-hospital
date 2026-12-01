import { Component } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { DIALOG_WIDTH_LG } from "@shared/constants/utility";

import { RequestPatientDocDialogComponent } from "src/app/shared/components/feature/request-patient-doc-dialog/request-patient-doc-dialog.component";

@Component({
  selector: 'app-nutrition-meal-catalog-layout',
  templateUrl: './nutrition-meal-catalog-layout.component.html',
  styleUrls: ['./nutrition-meal-catalog-layout.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpCatalogMaster" }]
})
export class NutritionMealCatalogLayoutComponent {

	public listingTabList: Array<{ tabName: string | any; icon: string; path: string }> = [
		{
			tabName: "nutrition_items",
			icon: "nutrition-catalog",
			path: "/corporate-management/nutrition-meal-catalog/nutrition-item"
		},
		{
			tabName: "nutrition_groups",
			icon: "seed-configuration",
			path: "/corporate-management/nutrition-meal-catalog/nutrition-group"
		}
	];

	
	public toggleListUrl = ["/corporate-management/nutrition-meal-catalog/nutrition-item"];

  constructor(
    private translocoService: TranslocoService, 
    public router: Router,
    public route: ActivatedRoute,
		private matDialog: MatDialog,
  ) {}

  openMedicalRecordRequestDialog() {
		this.matDialog.open(RequestPatientDocDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH_LG
		});
	}
}
