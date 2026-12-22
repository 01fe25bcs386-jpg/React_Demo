import { configureStore, createSlice } from "@reduxjs/toolkit";

const starterEvents = [
  { id: 1, name: "Code Sprint", category: "Coding", venue: "Computer Lab 1" },
  { id: 2, name: "Robo Wars", category: "Robotics", venue: "Main Auditorium" },
  { id: 3, name: "Tech Quiz", category: "Quiz", venue: "Seminar Hall" }
];

const eventsSlice = createSlice({
  name: "events",
  initialState: starterEvents,
  reducers: {
    addEvent: (state, action) => {
      state.push(action.payload);
    },
    updateEvent: (state, action) => {
      const idx = state.findIndex(item => item.id === action.payload.id);
      if (idx !== -1) state[idx] = action.payload;
    },
    deleteEvent: (state, action) => state.filter(item => item.id !== action.payload)
  }
});

const participantSlice = createSlice({
  name: "participants",
  initialState: [],
  reducers: {
    addParticipant: (state, action) => {
      state.push(action.payload);
    },
    removeParticipant: (state, action) => state.filter(p => p.id !== action.payload)
  }
});

export const { addEvent, updateEvent, deleteEvent } = eventsSlice.actions;
export const { addParticipant, removeParticipant } = participantSlice.actions;

export const store = configureStore({
  reducer: {
    events: eventsSlice.reducer,
    participants: participantSlice.reducer
  }
});
