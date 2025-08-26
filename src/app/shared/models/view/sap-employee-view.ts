import { ISapCLevel, ISapDepartment, ISapEmployee, ISapEmployeeGender, ISapEmployeeList, ISapPatient, ISapPosition } from "../interfaces/http/ISapEmployees";




export class SapDepartmentViewModel {
  department_code: string;
  department_name: string;
  department_abbr: string;
  department_abbr_eng: string;
  department_name_eng: string;

  static mapFromHttpModel(httpData: ISapDepartment){
    const viewData = new SapDepartmentViewModel();
    viewData.department_code = httpData?.department_code;
    viewData.department_name = httpData?.department_name;
    viewData.department_abbr = httpData?.department_abbr;
    viewData.department_abbr_eng = httpData?.department_abbr_eng;
    viewData.department_name_eng = httpData?.department_name_eng;

    return viewData;
  } 
}

export class SapPositionViewModel {
  position_code_c: string;
  position_name_c: string;
  position_abbr_c: string;

  static mapFromHttpModel(httpData: ISapPosition){
    const viewData = new SapPositionViewModel();

    viewData.position_abbr_c = httpData?.position_abbr_c;
    viewData.position_name_c = httpData?.position_name_c;
    viewData.position_code_c = httpData?.position_code_c;
    
    return viewData;
  }
}

export class SapCLevelViewModel {
  clevel: string;

  static mapFromHttpModel(httpData: ISapCLevel){
    const viewData = new SapCLevelViewModel();
    viewData.clevel = httpData?.clevel;
    return viewData;
  }
}

export class SapGenderViewModel {
  gender_code: string;
  value: string;

  static mapFromHttpModel(httpData: ISapEmployeeGender){
    const viewData = new SapGenderViewModel;
    viewData.gender_code = httpData.gender_code;
    viewData.value = httpData?.value;
    return viewData;
  }
}

export class SapEmployeeListViewModel {
  id: number;
  examination_date: string;
  pre_visit_no: string;
  employee_detail: SapEmployeeViewModel;


  static mapFromHttpModel(httpData: ISapEmployeeList){
    const viewData = new SapEmployeeListViewModel();
    viewData.id = httpData.id;
    viewData.examination_date = httpData.examination_date;
    viewData.pre_visit_no = httpData.pre_visit_no;
    viewData.employee_detail = SapEmployeeViewModel.mapFromHttpModel(httpData.employee_detail) ?? {};
    return viewData;
  }
}


export class SapEmployeeViewModel {
  employee_id: string;
  patient_details: ISapPatient;
  clevel: string;
  department_details: ISapDepartment;
  national_id: string;
  gender_detail: ISapEmployeeGender;
  position_code_c: string;
  patient_name: string;
  position_name_c: string;
  date_of_birth: string;
  department_name: string;
  patient_id: string;
  age: number;
  sex: string;

  static mapFromHttpModel(httpData: ISapEmployee){
    const viewData = new SapEmployeeViewModel();
    viewData.employee_id = httpData?.employee_id;
    viewData.position_code_c = httpData?.position_code_c;
    viewData.position_name_c = httpData?.position_name_c;
    viewData.national_id = httpData?.national_id;
    viewData.clevel = httpData?.clevel;
    viewData.patient_details = httpData?.patient_details;
    viewData.department_details = httpData?.department_details;
    viewData.gender_detail = httpData?.gender_detail;
    viewData.patient_name = httpData?.patient_details?.person_detail?.person_full_name;
    viewData.date_of_birth = httpData?.date_of_birth;
    viewData.sex = httpData?.gender_detail?.value;
    viewData.patient_id = httpData?.patient_id;
    viewData.age = httpData?.age;
    viewData.department_name = httpData?.department_details?.department_name_eng;

    
    return viewData;
  }
}

