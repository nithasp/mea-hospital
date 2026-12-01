import { ChangeDetectorRef, Component, Input, OnInit, SimpleChanges, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { DeleteDialogWrapperComponent } from '@shared/components/wrapper/delete-dialog-wrapper/delete-dialog-wrapper.component';
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { employeeFiltersForm } from '@shared/models/forms/checkup-project-setup.form';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { checkupProjectSetupViewModel } from '@shared/models/view/checkup-project-setup.view';
import { CorpMedicalPackageItemViewModel } from '@shared/models/view/corp-medical-package-item.view';
import { SapDepartmentViewModel, SapPositionViewModel, SapCLevelViewModel, SapGenderViewModel, SapEmployeeListViewModel } from '@shared/models/view/sap-employee-view';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { CheckupProjectSetupWrapperService } from '@shared/services/local-services/wrapper/checkup-project-setup-wrapper.service';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';
import { catchError, finalize, Observable, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { SelectionModel } from '@angular/cdk/collections';

@Component({
  selector: 'app-list-employee',
  templateUrl: './list-employee.component.html',
  styleUrl: './list-employee.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "checkupProjectSetup" }]
})
export class ListEmployeeComponent extends BaseComponent implements OnInit {
  constructor(
    private fb: FormBuilder,
    private translocoService: TranslocoService,
    private projectSetupWrapperService: CheckupProjectSetupWrapperService,
		private matDialog: MatDialog,
    private utilityService: UtilityService,
    private cdr: ChangeDetectorRef,
  ){
    super()
  }

  public _pageConfig: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};


  public filtersForm: FormGroup<employeeFiltersForm>;
	public columns: any[] = [];
  public isLoading: boolean = false;
  public totalItems: number = 0;
  public deleteAllBtnEnabled: boolean = false;
	public _triggerSearch$: Subject<void> = new Subject();
  public employeeListAdded: SapEmployeeListViewModel[] = [];
  public filtersApplied: boolean = false;

  public selectedEmployeeIds: Set<number> = new Set();
	public rowResourceSelection: SelectionModel<SapEmployeeListViewModel> = new SelectionModel<SapEmployeeListViewModel>(true, [], false, (o1, o2) => o1.id === o2.id);
  public selectedEmployees: SelectionModel<SapEmployeeListViewModel> = new SelectionModel<SapEmployeeListViewModel>(true, [], false, (o1, o2) => o1.id === o2.id);

  @ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

  @Input() projectId: number;
  @Input() medicalPackageId: number;
  @Input() medicalPackageDetail: CorpMedicalPackageItemViewModel;
  @Input() projectDetail: checkupProjectSetupViewModel;
  @Input() departmentList: (filters: ICommonFiltersV2) => Observable<AutoCompleteOption<SapDepartmentViewModel>[]>;
  @Input() positionList: (filters: ICommonFiltersV2 ) => Observable<AutoCompleteOption<SapPositionViewModel>[]>;
  @Input() cLevelList: (filters: ICommonFiltersV2 ) => Observable<AutoCompleteOption<SapCLevelViewModel>[]>;
  @Input() genderList: (filters: ICommonFiltersV2 ) => Observable<AutoCompleteOption<SapGenderViewModel>[]>;
  @Input() departmentFilters : ICommonFiltersV2;
  @Input() positionFilters : ICommonFiltersV2;
  @Input() cLevelFilters : ICommonFiltersV2;
  @Input() reloadListemployees: boolean = false;

  ngOnInit(): void {
    this.filtersForm = this.fb.group(new employeeFiltersForm());
    this._pageConfig.project_id = Number(this.projectId) ?? null;
    this._pageConfig.project_medical_package_id = Number(this.medicalPackageId) ?? null;
  }

  ngOnChanges(changes: SimpleChanges): void {
		if (changes["reloadListemployees"] && !changes["reloadListemployees"].firstChange) {
			this._triggerSearch$.next();
		}
	}

  ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
      this.loadList();
		}, TABLE_LOAD_DELAY);
	}

  get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

  public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
    this._triggerSearch$.next();
	}

  public clearFilters(){
    this.filtersForm.reset();
    this._pageConfig = {
      page_no: 1,
		  page_size: DEFAULT_PAGE_SIZE
    }

    this._pageConfig.project_id = Number(this.projectId) ?? null;
    this._pageConfig.project_medical_package_id = Number(this.medicalPackageId) ?? null;

    this._triggerSearch$.next();
  }

  public applyFilters(){
    this.filtersApplied = true;
    this._pageConfig.department_codes = this.filtersForm.value.department!?.length > 0 ? this.filtersForm.value.department : undefined;
    this._pageConfig.position_codes = this.filtersForm.value.position!?.length > 0 ? this.filtersForm.value.position : undefined;
    this._pageConfig.c_levels = this.filtersForm.value.c_level!?.length > 0 ? this.filtersForm.value.c_level : undefined;
    this._pageConfig.age_min = this.filtersForm.value.min_age ? Number(this.filtersForm.value.min_age) : undefined;
    this._pageConfig.age_max = this.filtersForm.value.max_age ? Number(this.filtersForm.value.max_age) : undefined;
    this._pageConfig.gender_code = this.filtersForm.value.sex!?.length > 0 ? this.filtersForm.value.sex : undefined;
    this._pageConfig.page_no = 1;
    this._triggerSearch$.next();
  }


  onAgeBlur(type: 'MIN_VALUE' | 'MAX_VALUE') {
    const minControl = this.filtersForm.controls.min_age;
    const maxControl = this.filtersForm.controls.max_age;
  
    let minAge = typeof minControl.value === 'number' ? minControl.value : parseInt(minControl.value || '0', 10);
    let maxAge = typeof maxControl.value === 'number' ? maxControl.value : parseInt(maxControl.value || '0', 10);
  
    if (minAge > 110) {
      minAge = 0;
      minControl.setValue(0);
    }
    if (maxAge > 110) {
      maxAge = 110;
      maxControl.setValue(110);
    }
  
    if (minAge > maxAge) {
      if (type === 'MIN_VALUE') {
        maxControl.setValue(minAge);
      } else {
        minControl.setValue(maxAge);
      }
    }
  
    minAge = typeof minControl.value === 'number' ? minControl.value : parseInt(minControl.value || '0', 10);
    maxAge = typeof maxControl.value === 'number' ? maxControl.value : parseInt(maxControl.value || '0', 10);
  
    if (minAge > maxAge) {
      minControl.setValue(maxAge);
      maxControl.setValue(minAge);
    }
  }

  rowResourceSelectionChanged(data: SapEmployeeListViewModel[]){
    this.rowResourceSelection.selected.forEach(row => {
      if(this.selectedEmployeeIds.has(row.id)) {
        this.selectedEmployeeIds.delete(row.id);
        this.selectedEmployees.deselect(row);
      }
    });

		this.rowResourceSelection.clear();
		this.rowResourceSelection.select(...data);

    data.forEach(item => {
      if(!this.selectedEmployeeIds.has(item.id)) {
        this.selectedEmployeeIds.add(item.id);
        
        this.selectedEmployees.select(item);
      }
    });
  }

  hasActiveFilters(): boolean {
    
    return (
      (this.filtersForm.controls.department.value && this.filtersForm.controls.department.value.length > 0) ||
      (this.filtersForm.controls.position.value && this.filtersForm.controls.position.value.length > 0) ||
      (this.filtersForm.controls.c_level.value && this.filtersForm.controls.c_level.value.length > 0) ||
      (this.filtersForm.controls.sex.value && this.filtersForm.controls.sex.value.length > 0) ||
      (!!this.filtersForm.controls.min_age.value) &&
      (!!this.filtersForm.controls.max_age.value)
    );
  }

  get isDisabled(): boolean {
    return !this.hasActiveFilters();
  }

  public deleteEmployee(id: number[]){
    this.matDialog
			.open(DeleteDialogWrapperComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					description: this.translocoService.selectTranslate(
						"are_you_sure_you_want_to_delete_this_employee",
						{},
						"checkupProjectSetup"
					),
					title: this.translocoService.selectTranslate("delete_entry", {}, "checkupProjectSetup"),
					deleteActionCallback: () => this.deleteEmployeeCallBack(id),
					successMsg: this.translocoService.translate("employee_deleted_successfully", {}, "checkupProjectSetup")
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: boolean) => {
					if (response) {
            this.deleteAllBtnEnabled = false;
            this.employeeListAdded = this.employeeListAdded.filter(item => !(id.includes(item.id)));
            this._triggerSearch$.next();
					}
				}
			});
  }

  public deleteEmployeeCallBack(employeeIds: number[]){
		  return this.projectSetupWrapperService.deleteEmployees({ids: employeeIds});
  }

  public deleteAll(){
    this.deleteAllBtnEnabled = true;
  }

  public deleteAllConfirm(){
    const selectedEmployeesArray = [...this.selectedEmployees.selected];
    const employeeIds = selectedEmployeesArray.map(item => item.id);
    this.deleteEmployee(employeeIds);
    
  }

  public cancelDeleteAll(){
    this.deleteAllBtnEnabled = false;
    this.rowResourceSelection.clear();
    this.selectedEmployeeIds.clear();
    this.selectedEmployees.clear();
  }

  public loadList(){


    this._triggerSearch$
    .pipe(
      this.pickUntil(),
      startWith(true),
      tap(() => {
          this.isLoading = true;
      }),
      switchMap(() => 
        this.projectSetupWrapperService.getEmployeesListAdded(this._pageConfig).pipe(
          this.pickFirstOrUntil(),
          catchError(err => {
            if (err.error?.data) {
              this.utilityService.displayErrorSnackbarWithMessage(err.error?.data);
            } else {
              console.log(err);
            }

            return of({
              content: [],
              total_elements: 0
            });
          }),
          finalize(() => {
            this.isLoading = false;
						this.cdr.markForCheck();
          })
        )
      )
      )
      .subscribe({
        next: response => {
          this.employeeListAdded = response.content ?? [];
          this.totalItems = response.total_elements ?? 0;

          if(this.deleteAllBtnEnabled){
            this.rowResourceSelection.clear();
            this.employeeListAdded.forEach(row => {
              if(this.selectedEmployeeIds.has(row.id)){
                this.rowResourceSelection.select(row);
              } 
          });
          }

          // this.rowResourceSelection.clear();
            // this.rowResourceSelectionChanged(this.employeeListAdded);
            // this.rowResourceSelection.select(...this.employeeListAdded);

          
        }}
       )
    
  }


  private setTableConfig(): void {
		this.columns = [
      {
				columnLabel: this.translocoService.selectTranslate("examination_date", {}, "checkupProjectSetup"),
				valueFieldPath: ["examination_date"],
				fieldId: "examination_date",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "checkupProjectSetup"),
				valueFieldPath: ["employee_detail","patient_id"],
				fieldId: "patient_id",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("employee_id", {}, "checkupProjectSetup"),
				valueFieldPath: ["employee_detail","employee_id"],
				fieldId: "employee_id",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("pre_visit_id", {}, "checkupProjectSetup"),
				valueFieldPath: ["pre_visit_no"],
				fieldId: "pre_visit_id",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "checkupProjectSetup"),
				valueFieldPath: ["employee_detail","patient_name"],
				fieldId: "patient_name",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("age", {}, "checkupProjectSetup"),
				valueFieldPath:  ["employee_detail","age"],
				fieldId: "age",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("sex", {}, "checkupProjectSetup"),
				valueFieldPath: ["employee_detail","sex"],
				fieldId: "sex",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("dob", {}, "checkupProjectSetup"),
				valueFieldPath: ["employee_detail","date_of_birth"],
				fieldId: "dob",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("department", {}, "checkupProjectSetup"),
				valueFieldPath: ["employee_detail","department_name"],
				fieldId: "department",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("position", {}, "checkupProjectSetup"),
				valueFieldPath: ["employee_detail","position_name_c"],
				fieldId: "position",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("c_level", {}, "checkupProjectSetup"),
				valueFieldPath: ["employee_detail","clevel"],
				fieldId: "c_level",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("", {}, "checkupProjectSetup"),
				valueFieldPath: null,
				fieldId: "action",
				hide: false,
				show: true,
        cellTemplate: this.actionTemplate
			},
    ]
	}
}
