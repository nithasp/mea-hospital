export interface ISapDepartment {
  department_code: string;
  department_name: string;
  department_abbr: string;
  department_abbr_eng: string;
  department_name_eng: string;
}


export interface ISapPosition {
  position_code_c: string;
  position_name_c: string;
  position_abbr_c: string;
}

export interface ISapCLevel {
  clevel: string;
}

export interface ISapEmployeeList {
  id: number;
  examination_date: string;
  pre_visit_no: string;
  employee_detail: ISapEmployee;
}

export interface ISapEmployee {
  employee_id: string;
  patient_details: ISapPatient;
  clevel: string;
  department_details: ISapDepartment;
  national_id: string;
  gender_detail: ISapEmployeeGender;
  position_code_c: string;
  position_name_c: string;
  date_of_birth: string;
  patient_id: string;
  age: number;

}

export interface ISapPatient {
  id: string;
  id_ulid: string;
  person_detail: ISapPersonDetail;
}

export interface ISapPersonDetail{
  person_full_name: string;
  person_full_name_th: string;
}

export interface ISapEmployeeGender{
  gender_code: string;
  value: string;
}

