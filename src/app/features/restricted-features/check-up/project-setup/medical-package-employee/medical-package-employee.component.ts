import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { finalize, forkJoin } from 'rxjs';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { CorpMedicalPackageItemWrapperService } from '@shared/services/local-services/wrapper/corp-medical-package-catalog-wrapper.service';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { CorpMedicalPackageItemViewModel } from "@shared/models/view/corp-medical-package-item.view";
import { CheckupProjectSetupWrapperService } from '@shared/services/local-services/wrapper/checkup-project-setup-wrapper.service';
import { checkupProjectSetupViewModel } from '@shared/models/view/checkup-project-setup.view';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';

@Component({
  selector: 'app-medical-package-employee',
  templateUrl: './medical-package-employee.component.html',
  styleUrl: './medical-package-employee.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "checkupProjectSetup" }]
})
export class MedicalPackageEmployeeComponent extends BaseComponent implements OnInit {
  constructor(
    private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
    private router: Router,
    private route: ActivatedRoute,
    private corpMedicalPackageService: CorpMedicalPackageItemWrapperService,
    private projectSetupWrapperService: CheckupProjectSetupWrapperService,
    private utilityService : UtilityService

  ){
    super()
  }

  public departmentFilters: ICommonFiltersV2 = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE
  }

  public positionFilters: ICommonFiltersV2 = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE
  }

  public cLevelFilters: ICommonFiltersV2 = {
    page_no: 1,
    page_size: DEFAULT_PAGE_SIZE
  }

  public projectId: number;
  public medicalPackageId: number;
  public medicalPackageDetail: CorpMedicalPackageItemViewModel;
  public projectDetail: checkupProjectSetupViewModel;
  public isLoading: boolean = false;
  public reloadListemployees: boolean = false;

  ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

  ngOnInit(): void {
    this.projectId = this.route.snapshot.params['projectId'] ?? null;
    this.medicalPackageId = this.route.snapshot.params['medicalPackageId'] ?? null;
    if(this.medicalPackageId && this.medicalPackageId){
      this.getProjectAndMedicalPackageDetails();
    }else{
      this.backToProjectInfo();
    }
  }


  public getProjectAndMedicalPackageDetails(){

    this.isLoading = true;

    forkJoin([
      this.corpMedicalPackageService.getMedicalPackageItemById(this.medicalPackageId),
      this.projectSetupWrapperService.getProjectById(this.projectId)
    ])
    .pipe(
      this.pickFirstOrUntil(),
      finalize(() => this.isLoading = false)
    ).subscribe({
      next: ([res1, res2]) => {
        this.medicalPackageDetail = res1;
        this.projectDetail = res2;
        console.log(this.medicalPackageDetail);
        console.log(this.projectDetail);
      },
      error: err => {
        this.backToProjectInfo();
        return this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
      }
    })


    // this.corpMedicalPackageService.getMedicalPackageItemById(this.medicalPackageId).pipe(
    //   this.pickFirstOrUntil(),
    //   finalize(() => this.isLoading = false)
    // )
    // .subscribe({
    //   next: res => {
    //     this.medicalPackageDetail = res;
    //     console.log(this.medicalPackageDetail);
    //   },
    //   error: err => {
    //     this.backToProjectInfo();
    //     return this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
    //   }
    // })
  }

  public packageAdded(){
    this.reloadListemployees = !this.reloadListemployees;
  }

  public backToProjectInfo(){
    this.router.navigate([`${MAIN_MENU_ROUTES.checkUp}/${SUB_MENU_ROUTES.projectSetup}/edit-project/${this.projectId}`]);
  }

  public departmentList = (filters: ICommonFiltersV2) => {
    return this.projectSetupWrapperService.getDepartmentAutocompleteOptions(filters);
  }

  public positionList = (filters: ICommonFiltersV2) => {
    return this.projectSetupWrapperService.getPositionAutoCompleteOptionsV2(filters);
  }


  public cLevelList = (filters: ICommonFiltersV2) => {
    return this.projectSetupWrapperService.getCLevelAutoCompleteOptionsV2(filters);
  }

  public genderList = (filters: ICommonFiltersV2) => {
    return this.projectSetupWrapperService.getGenderAutoCompleteOptionsV2(filters);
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
					label: this.translocoService.selectTranslate("project_info", {}, "checkupProjectSetup"),
					url: `/${MAIN_MENU_ROUTES.checkUp}/${SUB_MENU_ROUTES.projectSetup}`
				},
        {
					label: this.translocoService.selectTranslate("add_new_employee", {}, "checkupProjectSetup"),
					url: `/${MAIN_MENU_ROUTES.checkUp}/${SUB_MENU_ROUTES.projectSetup}/add-employee`
				},
			]
		});
	}
}
