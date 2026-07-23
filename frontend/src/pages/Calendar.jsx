import React, { useState, useEffect } from 'react';
import { applicationsApi, opportunitiesApi } from '../services/api';
import PageHeader from '../components/PageHeader';
import LoadingSpinner from '../components/LoadingSpinner';
import { ChevronLeft, ChevronRight, MapPin, Building, Calendar as CalendarIcon } from 'lucide-react';
import { getMonthDays, getMonthName } from '../utils/dateUtils';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDayEvents, setSelectedDayEvents] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const [appsRes, oppsRes] = await Promise.all([
          applicationsApi.getAll(),
          opportunitiesApi.getAll()
        ]);
        
        const allEvents = [];
        
        // Add Application Events (Interviews, Next Actions)
        appsRes.data.data.forEach(app => {
          if (app.interviewDate) {
            allEvents.push({
              id: `int-${app._id}`,
              date: new Date(app.interviewDate),
              title: `Interview: ${app.opportunity.title}`,
              org: app.opportunity.organization,
              type: 'interview',
              color: 'bg-purple-500'
            });
          }
          if (app.nextActionDate && app.nextAction) {
            allEvents.push({
              id: `action-${app._id}`,
              date: new Date(app.nextActionDate),
              title: `Action: ${app.nextAction}`,
              org: app.opportunity.organization,
              type: 'action',
              color: 'bg-orange-500'
            });
          }
        });

        // Add Opportunity Deadlines (only if not already applied/rejected etc, just rough filter here)
        oppsRes.data.data.forEach(opp => {
          if (opp.deadline) {
            allEvents.push({
              id: `dead-${opp._id}`,
              date: new Date(opp.deadline),
              title: `Deadline: ${opp.title}`,
              org: opp.organization,
              type: 'deadline',
              color: 'bg-blue-500'
            });
          }
        });

        setEvents(allEvents);
      } catch (error) {
        console.error("Failed to load events", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const changeMonth = (offset) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
    setSelectedDayEvents(null);
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const { daysInMonth, firstDay } = getMonthDays(year, month);
  
  const days = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const getEventsForDay = (day) => {
    if (!day) return [];
    return events.filter(e => 
      e.date.getDate() === day && 
      e.date.getMonth() === month && 
      e.date.getFullYear() === year
    );
  };

  const isToday = (day) => {
    const today = new Date();
    return day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
  };

  return (
    <div className="animate-fade-in flex flex-col h-[calc(100vh-8rem)]">
      <PageHeader title="Schedule & Deadlines" />

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="flex flex-col lg:flex-row gap-6 h-full min-h-0">
          {/* Calendar Grid */}
          <div className="flex-1 bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col overflow-hidden min-h-[500px]">
            {/* Calendar Header */}
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50/50">
              <h2 className="text-xl font-display font-bold text-gray-900">
                {getMonthName(month)} {year}
              </h2>
              <div className="flex gap-2">
                <button onClick={() => changeMonth(-1)} className="p-2 rounded-lg hover:bg-gray-200 text-gray-600 transition-colors"><ChevronLeft size={20} /></button>
                <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1.5 text-sm font-medium rounded-lg hover:bg-gray-200 text-gray-700 transition-colors">Today</button>
                <button onClick={() => changeMonth(1)} className="p-2 rounded-lg hover:bg-gray-200 text-gray-600 transition-colors"><ChevronRight size={20} /></button>
              </div>
            </div>
            
            {/* Days of week */}
            <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                <div key={d} className="py-2 text-center text-xs font-bold text-gray-500 uppercase tracking-wider">{d}</div>
              ))}
            </div>
            
            {/* Days grid */}
            <div className="grid grid-cols-7 flex-1 auto-rows-fr">
              {days.map((day, idx) => {
                const dayEvents = getEventsForDay(day);
                return (
                  <div 
                    key={idx} 
                    onClick={() => day && setSelectedDayEvents(dayEvents)}
                    className={`border-r border-b border-gray-100 p-2 transition-colors relative ${day ? 'hover:bg-primary-50 cursor-pointer' : 'bg-gray-50/50'}`}
                  >
                    {day && (
                      <>
                        <div className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full mb-1 ${isToday(day) ? 'bg-primary-600 text-white' : 'text-gray-700'}`}>
                          {day}
                        </div>
                        <div className="space-y-1 overflow-hidden">
                          {dayEvents.slice(0, 3).map((e, i) => (
                            <div key={i} className={`w-2 h-2 rounded-full ${e.color} sm:w-auto sm:h-auto sm:px-1.5 sm:py-0.5 sm:text-[10px] sm:font-medium sm:text-white truncate`} title={e.title}>
                              <span className="hidden sm:inline">{e.title}</span>
                            </div>
                          ))}
                          {dayEvents.length > 3 && (
                            <div className="text-[10px] text-gray-500 font-medium hidden sm:block">+{dayEvents.length - 3} more</div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Details Sidebar */}
          <div className="w-full lg:w-80 bg-white rounded-2xl border border-gray-200 shadow-sm p-6 overflow-y-auto h-full max-h-[400px] lg:max-h-none">
            <h3 className="font-display font-bold text-gray-900 mb-6 flex items-center gap-2">
              <CalendarIcon size={20} className="text-primary-600" />
              {selectedDayEvents ? 'Events on this day' : 'Upcoming Events'}
            </h3>
            
            <div className="space-y-4">
              {(selectedDayEvents || events.filter(e => e.date >= new Date()).sort((a,b) => a.date - b.date).slice(0, 5)).length > 0 ? (
                (selectedDayEvents || events.filter(e => e.date >= new Date()).sort((a,b) => a.date - b.date).slice(0, 5)).map((event, i) => (
                  <div key={i} className="p-4 rounded-xl border border-gray-100 bg-gray-50 shadow-sm relative overflow-hidden">
                    <div className={`absolute left-0 top-0 bottom-0 w-1 ${event.color}`}></div>
                    <div className="text-xs font-medium text-gray-500 mb-1">{event.date.toLocaleDateString()}</div>
                    <h4 className="font-bold text-gray-900 text-sm mb-1">{event.title}</h4>
                    <div className="text-xs text-gray-600 flex items-center gap-1">
                      <Building size={12} /> {event.org}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">No events found.</div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
