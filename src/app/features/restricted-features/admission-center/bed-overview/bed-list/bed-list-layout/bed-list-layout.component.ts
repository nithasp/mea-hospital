import { AfterViewInit, Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { DIALOG_WIDTH_LG } from '@shared/constants/utility';
import { RequestPatientDocDialogComponent } from "src/app/shared/components/feature/request-patient-doc-dialog/request-patient-doc-dialog.component";

@Component({
  selector: 'app-bed-list-layout',
  templateUrl: './bed-list-layout.component.html',
  styleUrls: ['./bed-list-layout.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "admissionCenter" }]
})
export class BedListLayoutComponent extends BaseComponent implements OnInit, AfterViewInit {

  constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
    private translocoService: TranslocoService, 
		private matDialog: MatDialog,
  ) {
    super();
  }

  ngOnInit() {
	}

  ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, 750);
	}

  openMedicalRecordRequestDialog() {
		this.matDialog.open(RequestPatientDocDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH_LG
		});
	}

  private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("bed_overview", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("admission_center", {}, "breadcrumb"),
					url: "/corporate-management/catalog"
				},
				{
					label: this.translocoService.selectTranslate("bed_overview", {}, "breadcrumb"),
					url: "/corporate-management/catalog"
				},
				{
					label: this.translocoService.selectTranslate("bed_list", {}, "breadcrumb"),
					url: "/corporate-management/catalog"
				}
			]
		});
	}
}
