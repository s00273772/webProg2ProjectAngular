export interface Hiker {
  _id?: string;
  username: string;
  email: string;
  country?: string
}

export interface RegisterHikerDto {
  username: string;
  email: string;
  password: string;
  country?: string;
}


export interface LoginHikerDto {
  email: string;
  password: string;
}

