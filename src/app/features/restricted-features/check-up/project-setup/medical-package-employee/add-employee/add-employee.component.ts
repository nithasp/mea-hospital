import { ChangeDetectorRef, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { CorpMedicalPackageItemViewModel } from "@shared/models/view/corp-medical-package-item.view";
import { PageEvent } from '@angular/material/paginator';
import { ICommonFiltersV2 } from '@shared/models/interfaces/base/IFiltersV2';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { checkupProjectSetupViewModel } from '@shared/models/view/checkup-project-setup.view';
import { catchError, finalize, Observable, of, startWith, Subject, switchMap, tap } from 'rxjs';
import { CheckupProjectSetupWrapperService } from '@shared/services/local-services/wrapper/checkup-project-setup-wrapper.service';
import { SelectionModel } from '@angular/cdk/collections';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { employeeFiltersForm } from '@shared/models/forms/checkup-project-setup.form';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { SapCLevelViewModel, SapDepartmentViewModel, SapEmployeeViewModel, SapGenderViewModel, SapPositionViewModel } from '@shared/models/view/sap-employee-view';
import { addEmployeeToMedicalPackagePayload } from '@shared/models/payload/checkup-project-setup.payload';
import { formatDate } from '@angular/common';
import { DATE_PAYLOAD_FORMAT, DAYJS_DATE_FORMAT } from '@shared/constants/date-time';
import { formatDateTime } from '@shared/functions';
import { AutoCompleteOption } from '@ui/shared-resources/class/auto-complete.class';

@Component({
  selector: 'app-add-employee',
  templateUrl: './add-employee.component.html',
  styleUrl: './add-employee.component.scss',
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "checkupProjectSetup" }]
})
export class AddEmployeeComponent extends BaseComponent implements OnInit {
  constructor(
    private translocoService: TranslocoService,
    private projectSetupWrapperService: CheckupProjectSetupWrapperService,
    private cdr: ChangeDetectorRef,
    private utilityService: UtilityService,
    private fb: FormBuilder,
  ){
    super()
  }

  @Input() projectId: number;
  @Input() medicalPackageId: number;
  @Input() medicalPackageDetail: CorpMedicalPackageItemViewModel;
  @Input() projectDetail: checkupProjectSetupViewModel;
  @Input() departmentList: (filters: ICommonFiltersV2) => Observable<AutoCompleteOption<SapDepartmentViewModel>[]>;
  @Input() positionList: (filters: ICommonFiltersV2) => Observable<AutoCompleteOption<SapPositionViewModel>[]>;
  @Input() cLevelList: (filters: ICommonFiltersV2) => Observable<AutoCompleteOption<SapCLevelViewModel>[]>;
  @Input() genderList: (filters: ICommonFiltersV2) => Observable<AutoCompleteOption<SapGenderViewModel>[]>;
  @Input() departmentFilters : ICommonFiltersV2;
  @Input() positionFilters : ICommonFiltersV2;
  @Input() cLevelFilters : ICommonFiltersV2;

  @Output() packageAdded: EventEmitter<void> = new EventEmitter<void>();

  public employeeList: SapEmployeeViewModel[] = [];
  public selectedEmployeesCount: number = 0;
  public selectedResourceList : any[] = [];
  public filtersForm : FormGroup<employeeFiltersForm>;
  public filtersApplied: boolean = false;
  public selectAll : boolean = true;
  public isAddingEmployees : boolean = false;

  public selectedEmployeeIds: Set<string> = new Set();
	public rowResourceSelection: SelectionModel<SapEmployeeViewModel> = new SelectionModel<SapEmployeeViewModel>(true, [], false, (o1, o2) => o1.employee_id === o2.employee_id);
  public selectedEmployees: SelectionModel<SapEmployeeViewModel> = new SelectionModel<SapEmployeeViewModel>(true, [], false, (o1, o2) => o1.employee_id === o2.employee_id);


  public _pageConfig: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};


  public totalItems : number = 0;
  public isLoading: boolean = false;
	public columns: any[] = [];
	public _triggerSearch$: Subject<void> = new Subject();

  get pageNumber(): number {
		return (this._pageConfig.page_no as number) || 1;
	}

  public pageChanged(data: PageEvent): void {
		this.setFilterPageV2(this._pageConfig, data);
    this._triggerSearch$.next();
	}

  ngOnInit(): void {
    this.filtersForm = this.fb.group(new employeeFiltersForm());
  }

  ngAfterViewInit(): void {
		setTimeout(() => {
			this.setTableConfig();
      this.loadList();
		}, TABLE_LOAD_DELAY);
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
    this._pageConfig.project_id = Number(this.projectId) ?? null;
    this._pageConfig.project_medical_package_id = Number(this.medicalPackageId) ?? null;
    this._pageConfig.page_no = 1;
    this._triggerSearch$.next();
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
  

  public addEmployeeToMedicalPackage(){
    const selectedEmployeesArray = [...this.selectedEmployees.selected];
    const payload = addEmployeeToMedicalPackagePayload.mapFromViewModel(selectedEmployeesArray);
    payload.medical_package_id = +this.medicalPackageId;
    payload.examination_date = formatDateTime(this.filtersForm.value.examination_date!, DATE_PAYLOAD_FORMAT);
    payload.project_id = Number(this.projectId);

    this.isAddingEmployees  = true;
    
    this.projectSetupWrapperService.addEmployeesToMedicalPackage(payload)
    .pipe(
      this.pickFirstOrUntil(),
      finalize(() => this.isAddingEmployees = false)
    )
    .subscribe({
      next: res => {
        const successMsg = this.translocoService.translate('employees_added', {}, "checkupProjectSetup")
        this.utilityService.showSnackBarCloseLabel(successMsg);
        this.filtersForm = this.fb.group(new employeeFiltersForm());
        this.employeeList = [];
        this.totalItems = 0;
        this.rowResourceSelection.clear();
        this.selectedEmployeeIds.clear();
        this.selectedEmployees.clear();
        this.packageAdded.emit();
      },
      error: err => {
        return this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
      }
    })

  }

  public clearSelectAll(){
    if(this.selectAll){
      this.rowResourceSelection.clear();
      this.rowResourceSelectionChanged(this.employeeList);
      this.rowResourceSelection.select(...this.employeeList);
      this.selectAll = false;

    }else{
      this.rowResourceSelectionChanged([]);
      this.rowResourceSelection.deselect(...this.employeeList);
      this.selectAll = true;
    }
  }

  public rowResourceSelectionChanged(data: SapEmployeeViewModel[]){
    this.rowResourceSelection.selected.forEach(row => {
      if(this.selectedEmployeeIds.has(row.employee_id)) {
        this.selectedEmployeeIds.delete(row.employee_id);
        this.selectedEmployees.deselect(row);
      }
    });

		this.rowResourceSelection.clear();
		this.rowResourceSelection.select(...data);
		this.selectedResourceList = data;

    data.forEach(item => {
      if(!this.selectedEmployeeIds.has(item.employee_id)) {
        this.selectedEmployeeIds.add(item.employee_id);
        
        this.selectedEmployees.select(item);
      }
    });
  }

  public loadList(){


    this._triggerSearch$
    .pipe(
      this.pickUntil(),
      tap(() => {
          this.isLoading = true;
      }),
      switchMap(() => 
        this.projectSetupWrapperService.getEmployeesList(this._pageConfig).pipe(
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
          this.employeeList = response.content ?? [];
          this.totalItems = response.total_elements ?? 0;

          //for default select all
          // this.rowResourceSelection.clear();
          // this.rowResourceSelectionChanged(this.employeeList);
          // this.rowResourceSelection.select(...this.employeeList);

          // for manual selection
          this.rowResourceSelection.clear();
          this.employeeList.forEach(row => {
            if(this.selectedEmployeeIds.has(row.employee_id)){
              this.rowResourceSelection.select(row);
            } 
          });
        }}
       )
    
  }

  private setTableConfig(): void {
		this.columns = [
      {
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "checkupProjectSetup"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("employee_id", {}, "checkupProjectSetup"),
				valueFieldPath: ["employee_id"],
				fieldId: "employee_id",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "checkupProjectSetup"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("sex", {}, "checkupProjectSetup"),
				valueFieldPath: ["sex"],
				fieldId: "sex",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("age", {}, "checkupProjectSetup"),
				valueFieldPath: ["age"],
				fieldId: "age",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("dob", {}, "checkupProjectSetup"),
				valueFieldPath: ["date_of_birth"],
				fieldId: "dob",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("department", {}, "checkupProjectSetup"),
				valueFieldPath: ["department_name"],
				fieldId: "department",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("position", {}, "checkupProjectSetup"),
				valueFieldPath: ["position_name_c"],
				fieldId: "position",
				hide: false,
				show: true,
			},
      {
				columnLabel: this.translocoService.selectTranslate("c_level", {}, "checkupProjectSetup"),
				valueFieldPath: ["clevel"],
				fieldId: "c_level",
				hide: false,
				show: true,
			},
    ]
	}
} 
