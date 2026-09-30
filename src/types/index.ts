export interface User {
  _id: string;
  name: string;
  email: string;
  phone?: number | string;
  picture?: string;
  isActive?: boolean;
  request?: boolean;
  deviceCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Pin {
  _id: string;
  name: string;
  state: boolean;
  userId: string;
  roomId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Room {
  _id: string;
  name: string;
  userId: string;
  pins: Pin[];
  createdAt?: string;
  updatedAt?: string;
}

export interface RequestState {
  switch: boolean;
  reading: boolean;
}

export interface TemperatureReading {
  location: string;
  temp: number;
  humidity: number;
  status: 'normal' | 'warning' | 'critical';
  time: string;
}

export interface TemperatureData {
  currentTemp: number;
  avgTemp?: number;
  maxTemp: number;
  minTemp: number;
  temperatureReadings: TemperatureReading[];
  chartData?: {
    times: string[];
    temperatures: number[];
    humidity: number[];
  };
}

export interface ApiResponse<T = any> {
  success?: boolean;
  message?: string;
  token?: string;
  data?: T;
  user?: User;
  errorCode?: number;
  errorMessage?: string;
}
