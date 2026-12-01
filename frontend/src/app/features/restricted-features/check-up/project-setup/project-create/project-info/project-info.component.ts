import { Component, Input, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { UploadedFilesListComponent } from '@shared/components/wrapper/bulk-upload/uploaded-files-list/uploaded-files-list.component';
import { DATE_PAYLOAD_FORMAT } from '@shared/constants/date-time';
import { getCurrentLocalDateTime } from '@shared/functions';
import { checkupProjectSetupForm } from '@shared/models/forms/checkup-project-setup.form';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { AuthenticationService } from '@shared/services/global-services/http/authentication.service';
import { CheckupProjectSetupWrapperService } from '@shared/services/local-services/wrapper/checkup-project-setup-wrapper.service';
import { finalize, of } from 'rxjs';

@Component({
  selector: 'app-project-info',
  templateUrl: './project-info.component.html',
  styleUrl: './project-info.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "checkupProjectSetup" }]

})
export class ProjectInfoComponent extends BaseComponent implements OnInit {

  constructor(
    private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private matDialog: MatDialog,
		private utilityService: UtilityService,
    private checkupProjectSetupWrapperService: CheckupProjectSetupWrapperService,
  ){
    super()
  }
  
  @Input() projectSetupForm: FormGroup<checkupProjectSetupForm>;
  @Input() isEditMode : boolean;
  @Input() projectId: number;
  public isLoading = true;

  public todayDate = getCurrentLocalDateTime(DATE_PAYLOAD_FORMAT);


  ngOnInit(): void {
    this.projectSetupForm.controls.project_start_date.setValue(this.todayDate);
  }

  public getUploadedRecords = (filters: any, file_id: number) => {
		return this.checkupProjectSetupWrapperService.getEmployeeUploadedRecords(filters, file_id).pipe(
			this.pickFirstOrUntil(),
			finalize(() => (this.isLoading = false))
		);
	};

  private deleteUploadedFile = (fileId: number) => {
		return this.checkupProjectSetupWrapperService.deleteBulkUploadedFile(fileId);
	};

  private deleteUploadedEmployeeRecords = (fileId: number, tempIds: number[]) => {
		return this.checkupProjectSetupWrapperService.deleteUploadedEmployeesRecords(fileId, tempIds);
	};

  openEmployeeUploadDialog(){
    const tableColumns = [
			{
				columnLabel: of("#"),
				valueFieldPath: null,
				fieldId: "rowIndex",
				width: "3%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("employee_id", {}, "checkupProjectSetup"),
				valueFieldPath: ["employee_id"],
				fieldId: "employee_id"
			},
			{
				columnLabel: this.translocoService.selectTranslate("name", {}, "checkupProjectSetup"),
				valueFieldPath: ["name"],
				fieldId: "name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("last_name", {}, "checkupProjectSetup"),
				valueFieldPath: ["last_name"],
				fieldId: "last_name"
			},
			{
				columnLabel: this.translocoService.selectTranslate("examination_date", {}, "checkupProjectSetup"),
				valueFieldPath: ["examination_date"],
				fieldId: "examination_date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("item_id", {}, "checkupProjectSetup"),
				valueFieldPath: ["item_id"],
				fieldId: "regional_name"
			},	
      {
				columnLabel: this.translocoService.selectTranslate("", {}, "checkupProjectSetup"),
				valueFieldPath: null,
				fieldId: "remark",
				width: "13%"
			},		
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "remove",
				width: "4%",
				static: true,
				class: "align-middle !text-center"
			}
		];

    this.matDialog
			.open(UploadedFilesListComponent, {
				autoFocus: false,
				width: "80%",
				height: "90%",
				maxHeight: "100vh",
				panelClass: "upload-files-list",
				data: {
					params: {
						module_name: "CHECK_UP_EMPLOYEE",
            project_id: this.projectId
					},
          listTitle$: this.translocoService.selectTranslate("upload_employee", {}, "checkupProjectSetup"),
					listDescription$: this.translocoService.selectTranslate(
						"upload_employee_description",
						{},
						"checkupProjectSetup"
					),
          customGetUploadedFilesAPIEnpoint:'check-up/employee/bulk_upload',
          customDownloadTemplateAPIEnpoint:'check-up/medical-package-employee/excel/en',
          customPostUploadedFilesAPIEnpoint:'check-up/employee/bulk_upload',
					bulkUploadColumns: tableColumns,
          deleteUploadedFile: this.deleteUploadedFile,
					getRecords: this.getUploadedRecords,
          deleteUploadedRecords: this.deleteUploadedEmployeeRecords,
					uploadFileCustomPath: "project_setup/temp",
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(() => {
				this.loadEmployeeList();
			});    
  }

  public loadEmployeeList(){

  }

}
