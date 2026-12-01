import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { checkupProjectSetupForm, checkupProjectSetupFormModel, MedicalPackageItemForm, medicalPackageFormModel} from '@shared/models/forms/checkup-project-setup.form';
import { checkupProjectSetupPayload } from '@shared/models/payload/checkup-project-setup.payload';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { CheckupProjectSetupWrapperService } from '@shared/services/local-services/wrapper/checkup-project-setup-wrapper.service';


@Component({
  selector: 'app-project-create',
  templateUrl: './project-create.component.html',
  styleUrl: './project-create.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "checkupProjectSetup" }]
})
export class ProjectCreateComponent extends BaseComponent implements OnInit{
  constructor(
    private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private utilityService: UtilityService,
    private projectSetupWrapperService: CheckupProjectSetupWrapperService
  ){
    super();
  }

	public projectSetupForm: FormGroup<checkupProjectSetupForm>;
  public isEditMode: boolean = false;
  public isSaving : boolean = false;
  public isLoading: boolean = false;
  public projectId: number;


  ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

  ngOnInit(): void {
    this.projectId = this.route.snapshot.params["projectId"] ?? null;
    this.isEditMode = !!this.projectId;
    this.projectSetupForm = this.fb.group(new checkupProjectSetupForm());
    if(this.isEditMode){
      this.getProjectById(this.projectId);
    }
  }

  public backToList(){
    this.router.navigate([`${MAIN_MENU_ROUTES.checkUp}/${SUB_MENU_ROUTES.projectSetup}`])
  }


  public save(){
    this.projectSetupForm.markAllAsTouched();
		if (this.projectSetupForm.invalid) {
			this.utilityService.scrollToError();
			return;
		}

    const payload = checkupProjectSetupPayload.mapFromFormModel(this.projectSetupForm.getRawValue() as checkupProjectSetupFormModel);
    
    this.isSaving = true;
    this.projectSetupWrapperService.createProject(payload)
    .pipe(
      this.pickFirstOrUntil(),
      finalize(() => this.isSaving = false)
    )
    .subscribe({
      next: () => {
        const successMsg = this.translocoService.translate(payload.id ? 'updated_msg' : 'created_msg', {}, "checkupProjectSetup");
        this.utilityService.showSnackBarCloseLabel(successMsg);
        this.backToList();
      },
      error: err => {
        return this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
      }
    })
  }

  public getProjectById(id: number){
    this.isLoading = true;

    this.projectSetupWrapperService.getProjectById(id)
    .pipe(
      this.pickFirstOrUntil(),
      finalize(() => this.isLoading = false)
    )
    .subscribe({
      next: (res) => {
        this.projectSetupForm.patchValue(checkupProjectSetupFormModel.mapFromViewModel(res));
        res.project_medical_packages.map(item => {
          const medicalPackageFormGroup = this.fb.group(new MedicalPackageItemForm());
          medicalPackageFormGroup.patchValue(medicalPackageFormModel.mapFromViewModel(item));
          this.projectSetupForm.controls.project_medical_packages.push(medicalPackageFormGroup);
        })
      },
      error: err => {
        this.backToList();
        return this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
      }
    })
  }

  private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("project_setup", {}, "checkupProjectSetup"),
			items: [
				{
					label: this.translocoService.selectTranslate("check_up", {}, "checkupProjectSetup"),
					url: `/${MAIN_MENU_ROUTES.checkUp}`
				},
				{
					label: this.translocoService.selectTranslate("project_setup", {}, "checkupProjectSetup"),
					url: `/${MAIN_MENU_ROUTES.checkUp}/${SUB_MENU_ROUTES.projectSetup}`
				},
        {
					label: this.translocoService.selectTranslate("project_information", {}, "checkupProjectSetup"),
					url: `/${MAIN_MENU_ROUTES.checkUp}/${SUB_MENU_ROUTES.projectSetup}/create-project`
				}
			]
		});
	}
}
